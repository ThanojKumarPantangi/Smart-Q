import jwt from "jsonwebtoken";
import speakeasy from "speakeasy";
import crypto from "crypto";
import bcrypt from "bcrypt";
import redis from "../../config/redisClient.js";
import { v4 as uuidv4 } from "uuid";
import User from "../../models/user/user.model.js";
import UserSecurity from "../../models/auth/userSecurity.model.js";
import Device from "../../models/auth/device.model.js";
import { getLocationFromIp } from "../../utils/geo.util.js";
import { createSession } from "./session.service.js";
import { issueTokens } from "./token.service.js";
import { evaluateLoginRisk } from "./loginFlow.service.js";
import {validateLoginGeofence} from "./checkLoginGeofence.service.js"
import { createSecurityEvent,sendSecurityEmail } from "./securityAlert.service.js";
import verifyBothLocations from "../../utils/verfiyLocation.util.js"
import { updateDeviceRecord } from "./deviceSecurity.service.js";
import { setDeviceCookies,getDeviceSecretCookieName } from "../../utils/setDeviceCookies.util.js";
import {createLoginVerification} from "../../controllers/auth/loginVerification.controller.js"

export const verifyMfaService = async (tempToken, code, req, res) => {
  if (!tempToken || !code) {
    throw new Error("Invalid MFA request");
  }

  let decoded;

  try {
    decoded = jwt.verify(
      tempToken,
      process.env.MFA_TEMP_SECRET
    );
  } catch {
    throw new Error("MFA session expired");
  }

  if ( !decoded?.id || decoded.type !== "MFA_PENDING") {
    throw new Error("Invalid MFA session");
  }

  const user = await User.findById(decoded.id);

  if (!user) {
    throw new Error("Invalid MFA session");
  }

  const security = await UserSecurity.findOne({
    user: user._id,
  });

  if (!security || security.mfaTempTokenId !== decoded.jti) {
    throw new Error("Invalid MFA session");
  }

  if (!security.mfaEnabled || !security.mfaSecret) {
    throw new Error("MFA not fully enabled");
  }

  // LOCK CHECK
  if (security.mfaLockedUntil && security.mfaLockedUntil > new Date()) {
    throw new Error(
      "MFA temporarily locked. Try later."
    );
  }

  const isValid = speakeasy.totp.verify({
    secret: security.mfaSecret,
    encoding: "base32",
    token: code,
    window: 1,
  });

  // INVALID CODE HANDLING
  if (!isValid) {
    security.failedMfaAttempts =
      (security.failedMfaAttempts || 0) + 1;

    const attempts = security.failedMfaAttempts;

    const delay = Math.min(
      1000 * Math.pow(2, attempts - 1),
      30000
    );

    await security.save();

    await new Promise((resolve) =>
      setTimeout(resolve, delay)
    );

    if (attempts >= 5) {
      security.mfaLockedUntil = new Date(
        Date.now() + 10 * 60 * 1000
      );

      security.failedMfaAttempts = 0;

      await security.save();

      throw new Error(
        "Too many failed attempts. MFA locked for 10 minutes."
      );
    }

    throw new Error("Invalid MFA code");
  }

  // SUCCESS â†’ RESET MFA SECURITY STATE
  security.failedMfaAttempts = 0;
  security.mfaLockedUntil = undefined;
  security.mfaTempTokenId = undefined;

  await security.save();

  // Extract IP (Cloudflare priority)
  const ip =
    req.headers["cf-connecting-ip"] ||
    req.headers["x-forwarded-for"]
      ?.split(",")[0]
      ?.trim() ||
    req.ip;

  const cleanIp = ip?.startsWith("::ffff:")
    ? ip.replace("::ffff:", "")
    : ip;

  const deviceId = decoded.deviceId;
  const userAgent = req.headers["user-agent"];
  
  const deviceSecret = req.cookies[
    getDeviceSecretCookieName(user._id)
  ];

  // FINAL GEOFENCING CHECK
  await validateLoginGeofence(user, req);

  // FINAL LOGIN RISK EVALUATION
  const {
    riskScore,
    location,
    currentCountry,
    existingDevice,
    sameDeviceIdRecord,
    similarDevice,
  } = await evaluateLoginRisk({
    user,
    security,
    deviceId,
    cleanIp,
    userAgent,
    deviceSecret,
  });

  // SECURITY EVENT + EMAIL
  if (riskScore >= 50) {
    await createSecurityEvent({
      user,
      type:
        riskScore >= 90
          ? "BLOCKED_LOGIN"
          : "SUSPICIOUS_LOGIN",
      ip: cleanIp,
      country: currentCountry,
      deviceId,
      userAgent,
      riskScore,
    });

    await sendSecurityEmail({
      user,
      ip: cleanIp,
      country: currentCountry,
      deviceId,
      riskScore,
    });
  }

  // HARD BLOCK
  if (riskScore >= 90) {
    throw new Error(
      "Suspicious login attempt detected."
    );
  }

  // Verify whether GPS location and IP location are reasonably consistent
  // if (req.gpsLocation) {
  //   verifyBothLocations(
  //     req.gpsLocation,
  //     location
  //   );
  // }

  // Generate fresh device secret every login
  const newSecret = crypto
    .randomBytes(32)
    .toString("hex");

  const newHash = await bcrypt.hash(
    newSecret,
    12
  );

  // Update/Create device record
  await updateDeviceRecord(
    user,
    deviceId,
    cleanIp,
    userAgent,
    existingDevice,
    sameDeviceIdRecord,
    similarDevice,
    currentCountry,
    newHash
  );

  // Set fresh cookies
  setDeviceCookies(
    res,
    user,
    deviceId,
    newSecret
  );

  // Update account login memory
  security.lastLoginIp = cleanIp;
  security.lastLoginCountry = currentCountry;
  security.lastLoginAt = new Date();

  await security.save();

  // CREATE SESSION
  const session = await createSession(
    user,
    req,
    cleanIp,
    location,
    deviceId
  );

  // ISSUE TOKENS
  const tokens = await issueTokens(
    user,
    session
  );

  const shouldAskTrustDevice =
    !existingDevice?.isTrusted ||
    !similarDevice?.isTrusted ||
    false;

  return {
    ...tokens,
    user,
    shouldAskTrustDevice,
  };
};

export const handleMfaFlow = async (
  user,
  security,
  deviceId,
  deviceSecret,
  location,
  cleanIp,
  userAgent,
  existingDevice,
  riskScore,
) => {
  /*
    IMPORTANT:

    Only exact validated device should bypass MFA

    existingDevice =
    deviceId + valid deviceSecret match

    Only existingDevice is safe enough
    to be treated as trusted
  */

  const isTrustedDevice =
    existingDevice &&
    existingDevice.isTrusted &&
    existingDevice.trustExpiresAt > new Date();

  const isHighRisk = riskScore >= 50;

  let forceMfa = true;
  let emailVerificationRequired = false;

  /*
    DOCTOR + ADMIN

    Skip MFA only if:
    - trusted exact device
    - low risk login
  */
  if (user.role === "DOCTOR" || user.role === "ADMIN") {
    forceMfa = !isTrustedDevice || isHighRisk;
  }

  /*
    PATIENT

    If 2-step enabled:
    require trusted device OR low-risk login

    If 2-step disabled:
    require Email link verification for high-risk login
  */
  else if (user.role === "PATIENT") {
    if (security.twoStepEnabled) {
      forceMfa = !isTrustedDevice || isHighRisk;
    } else {
      forceMfa = false;
      emailVerificationRequired = isHighRisk;
    }
  }

  if (emailVerificationRequired) {
    const result = await createLoginVerification({
      user,
      location,
      cleanIp,
      userAgent,
      deviceId,
      deviceSecret,
      riskScore,
    });

    return {
      emailVerificationRequired: true,
      message: result?.message,
      success: result?.success,
      rawToken: result?.rawToken,
      uid: result?.uid,
    };
  }

  // No MFA required
  if (!forceMfa) {
    return null;
  }

  const tempJti = uuidv4();

  // First login / missing deviceId
  if (!deviceId) {
    deviceId = crypto.randomUUID();
  }

  const tempToken = jwt.sign(
    {
      id: user._id,
      type: "MFA_PENDING",
      deviceId,
      jti: tempJti,
    },
    process.env.MFA_TEMP_SECRET,
    {
      expiresIn: "5m",
    }
  );

  security.mfaTempTokenId = tempJti;

  await security.save();

  /*
    MFA not configured yet
    â†’ setup required
  */
  if (!security.mfaEnabled) {
    return {
      mfaSetupRequired: true,
      tempToken,
    };
  }

  /*
    Normal MFA verification required
  */
  return {
    mfaRequired: true,
    tempToken,
  };
};