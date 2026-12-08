import bcrypt from "bcrypt";
import crypto from "crypto";
import User from "../../models/user/user.model.js";
import UserSecurity from "../../models/auth/userSecurity.model.js";
import Device from "../../models/auth/device.model.js";
import { handlePasswordFailure, resetFailedAttempts } from "./loginFlow.service.js";
import { evaluateLoginRisk } from "./loginFlow.service.js";
import { handleMfaFlow } from "./mfa.service.js";
import { createSession } from "./session.service.js";
import { issueTokens } from "./token.service.js";
import { createSecurityEvent, sendSecurityEmail } from "./securityAlert.service.js";
import {updateDeviceRecord} from "./deviceSecurity.service.js"
import { setDeviceCookies, getDeviceSecretCookieName } from "../../utils/setDeviceCookies.util.js";
import { validatePassword } from "../../utils/password.util.js";

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || "12", 10);

export const loginService = async (email, password, req, res) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) throw new Error("Invalid Credentials");

  const { deviceId } = req.cookies;

  const deviceSecret = req.cookies[
    getDeviceSecretCookieName(user._id)
  ];

  let security = await UserSecurity.findOne({ user: user._id });

  if (!security) security = await UserSecurity.create({ user: user._id });

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    await handlePasswordFailure(user, security);
  }

  await resetFailedAttempts(security);

  if (!user.isPhoneVerified) throw new Error("Phone number not verified");

  if (user.role === "DOCTOR" && !user.isVerified) {
    throw new Error("Doctor not approved by admin");
  }

  const ip =
    req.headers["cf-connecting-ip"] ||
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.ip;

  const cleanIp = ip?.startsWith("::ffff:")
    ? ip.replace("::ffff:", "")
    : ip;

  const userAgent = req.headers["user-agent"];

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

  if (riskScore >= 90) {
    throw new Error("Suspicious login attempt detected.");
  }

  // Verify whether GPS location and IP location are reasonably consistent.

  // if (req.gpsLocation) {
  //   verifyBothLocations(req.gpsLocation, location);
  // }

  const mfaResult = await handleMfaFlow(
    user,
    security,
    deviceId,
    deviceSecret,
    location,
    cleanIp,
    userAgent,
    existingDevice,
    riskScore
  );

  if (mfaResult) {
    return mfaResult;
  }

  const newSecret = crypto.randomBytes(32).toString("hex");
  const newHash = await bcrypt.hash(newSecret, 12);
  const finalDeviceId = deviceId || crypto.randomUUID();

  await updateDeviceRecord(
    user,
    finalDeviceId,
    cleanIp,
    userAgent,
    existingDevice,
    sameDeviceIdRecord,
    similarDevice,
    currentCountry,
    newHash
  );

  if (res) {
    setDeviceCookies(res, user, finalDeviceId, newSecret);
  }

  security.lastLoginIp = cleanIp;
  security.lastLoginCountry = currentCountry || null;
  security.lastLoginAt = new Date();
  await security.save();

  const session = await createSession(user, req, cleanIp, location, finalDeviceId);
  const tokens = await issueTokens(user, session);

  // Security Alert service
  if (riskScore >= 50) {
    await createSecurityEvent({
      user,
      type: riskScore >= 90 ? "BLOCKED_LOGIN" : "SUSPICIOUS_LOGIN",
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

  return { ...tokens, user };
};

export const signupService = async ({
  name,
  email,
  phone,
  password,
}) => {
  const existingUser = await User.findOne({
    $or: [{ email }, { phone }],
  });

  if (existingUser) {
    throw new Error("User already exists with email or phone");
  }

  const validpass = validatePassword(password);

  if (!validpass.ok) {
    throw new Error(validpass.reason);
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    name: name.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    phone,
    password: hashedPassword,
    role: "PATIENT",
    isPhoneVerified: false,
    isActive: true,
  });

  //create security state
  await UserSecurity.create({
    user: user._id,
  });

  return user;
};

export const doctorSignupService = async ({
  email,
  doctorRollNo,
  phone,
  password,
}) => {
  const doctor = await User.findOne({
    email,
    doctorRollNo,
    role: "DOCTOR",
  });

  if (!doctor) {
    throw new Error("Doctor not pre-registered");
  }

  if (doctor.password) {
    throw new Error("Doctor already completed signup");
  }

  const validpass = validatePassword(password);

  if (!validpass.ok) {
    throw new Error(validpass.reason);
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

  doctor.phone = phone;
  doctor.password = hashedPassword;
  doctor.isPhoneVerified = false;
  doctor.isActive = true;

  await doctor.save();

  // ensure security document exists
  const existingSecurity = await UserSecurity.findOne({ user: doctor._id });

  if (!existingSecurity) {
    await UserSecurity.create({ user: doctor._id });
  }

  return doctor;
};

export const trustDeviceService = async (
  userId,
  deviceId,
  role
) => {
  const device = await Device.findOne({
    user: userId,
    deviceId,
    revoked: false,
  });

  if (!device) {
    throw new Error("Device not found");
  }

  /*
    Trusted device limits
    PATIENT â†’ 3
    DOCTOR â†’ 2
    ADMIN â†’ 1
  */

  let maxTrustedDevices = 3;
  let duration;

  if (role === "PATIENT") {
    maxTrustedDevices = 3;
    duration = 30 * 24 * 60 * 60 * 1000;
  } 
  else if (role === "DOCTOR") {
    maxTrustedDevices = 2;
    duration = 24 * 60 * 60 * 1000;
  } 
  else if (role === "ADMIN") {
    maxTrustedDevices = 1;
    duration = 12 * 60 * 60 * 1000;
  }

  const now = new Date();

  // Count active trusted devices only
  const trustedCount = await Device.countDocuments({
    user: userId,
    isTrusted: true,
    revoked: false,
    trustExpiresAt: { $gt: now },
  });

  /*
    If current device is already trusted,
    just refresh trust duration.
  */
  if (device.isTrusted && device.trustExpiresAt > now) {
    device.trustExpiresAt = new Date(
      Date.now() + duration
    );
    device.lastUsedAt = now;

    await device.save();

    return {
      message: "Device trust refreshed successfully",
      trustedCount,
      maxTrustedDevices,
      replacedOldest: false,
    };
  }

  /*
    If limit reached and trying to trust a new device:
    Automatically replace oldest trusted device
  */
  let replacedOldest = false;

  if (trustedCount >= maxTrustedDevices) {
    const oldestTrustedDevice = await Device.findOne({
      user: userId,
      isTrusted: true,
      revoked: false,
      trustExpiresAt: { $gt: now },
      _id: { $ne: device._id },
    }).sort({ lastUsedAt: 1 });

    if (oldestTrustedDevice) {
      oldestTrustedDevice.isTrusted = false;
      oldestTrustedDevice.trustExpiresAt = null;

      await oldestTrustedDevice.save();
      replacedOldest = true;
    }
  }

  // Trust current device
  device.isTrusted = true;
  device.trustExpiresAt = new Date(
    Date.now() + duration
  );
  device.lastUsedAt = now;

  await device.save();

  return {
    message: replacedOldest
      ? "Oldest trusted device replaced successfully"
      : "Device trusted successfully",
    trustedCount: replacedOldest
      ? trustedCount
      : Math.min(trustedCount + 1, maxTrustedDevices),
    maxTrustedDevices,
    replacedOldest,
  };
};

export const removeTrustService = async (userId, deviceId) => {
  const device = await Device.findOne({
    user: userId,
    deviceId,
  });

  if (!device) {
    throw new Error("Device not found");
  }

  device.isTrusted = false;
  device.trustExpiresAt = null;

  await device.save();
};