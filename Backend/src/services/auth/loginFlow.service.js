import Device from "../../models/auth/device.model.js";
import redis from "../../config/redisClient.js";
import { getLocationFromIp } from "../../utils/geo.util.js";
import bcrypt from "bcrypt";
import { match } from "assert";

export const evaluateLoginRisk = async ({
  user,
  security,
  deviceId,
  cleanIp,
  userAgent,
  deviceSecret,
}) => {
  let riskScore = 0;

  const DEVICE_EXPIRY_DAYS = 60;
  const now = new Date();

  const location = await getLocationFromIp(cleanIp, redis);
  const currentCountry = location?.country || null;

  let existingDevice = null;
  let similarDevice = null;
  let sameDeviceIdRecord = null;

  // Exact device match using deviceId + deviceSecret
  if (deviceId && deviceSecret) {
    const device = await Device.findOne({
      user: user._id,
      deviceId,
    });

    if (device) {
      const isMatch = await bcrypt.compare(
        deviceSecret.trim(),
        device.deviceSecretHash
      );

      if (isMatch) {
        existingDevice = device;
      }
    }
  }

  /*
    Same deviceId exists but secret missing / invalid
    â†’ known device but trust proof failed
  */
  if (!existingDevice && deviceId) {
    sameDeviceIdRecord = await Device.findOne({
      user: user._id,
      deviceId,
    });
  }

  /*
    Similar device match only if:
    - exact trusted device not found
    - same deviceId record not found
  */
  if (!existingDevice && !sameDeviceIdRecord && userAgent) {
    similarDevice = await Device.findOne({
      user: user._id,
      userAgent,
      lastCountry: currentCountry || undefined,
    });

    /*
      If similar device is already trusted,
      treat it as NEW device.

      Prevents:
      incognito login
      â†’ replacing old trusted device
    */
    if (similarDevice?.isTrusted) {
      similarDevice = null;

      // Extra risk because trusted device proof failed
      riskScore += 20;
    }
  }

  /*
    CASE 1:
    Exact trusted device match
    â†’ lowest risk path
  */
  if (existingDevice) {
    const lastUsed = new Date(existingDevice.lastUsedAt);
    const diffDays =
      (now - lastUsed) / (1000 * 60 * 60 * 24);

    // Device unused for too long
    if (diffDays > DEVICE_EXPIRY_DAYS) {
      riskScore += 40;
    }

    // IP changed from previous login
    if (existingDevice.lastIp !== cleanIp) {
      riskScore += 20;
    }

    // Country changed from previous trusted login
    if (existingDevice.lastCountry && currentCountry && existingDevice.lastCountry !== currentCountry) {
      riskScore += 50;
    }

    const existingUA = existingDevice.userAgent || "";
    const currentUA = userAgent || "";

    // Browser / platform looks different
    if (existingUA && currentUA && !currentUA.includes(existingUA.split(" ")[0])) {
      riskScore += 15;
    }

    // Device exists but not marked trusted
    if (!existingDevice.isTrusted) {
      riskScore += 20;
    }

    // Trusted device expired
    if ( existingDevice.trustExpiresAt && existingDevice.trustExpiresAt < now
    ) {
      riskScore += 30;
    }
  }

  /*
    CASE 2:
    Same deviceId found
    but secret missing / invalid

    Known device,
    but trust proof failed
  */
  else if (sameDeviceIdRecord) {
    // Medium risk because device is known
    // but secure proof is missing
    riskScore += 30;

    // IP changed
    if (sameDeviceIdRecord.lastIp !== cleanIp) {
      riskScore += 15;
    }

    // Country changed
    if (sameDeviceIdRecord.lastCountry && currentCountry && sameDeviceIdRecord.lastCountry !== currentCountry) {
      riskScore += 40;
    }
  }

  /*
    CASE 3:
    Similar untrusted device

    Same browser/device pattern
    but not exact device proof
  */
  else if (similarDevice) {
    // Lower than new device
    // but still requires caution
    riskScore += 25;

    // IP changed
    if (similarDevice.lastIp !== cleanIp) {
      riskScore += 15;
    }

    // Country changed
    if (similarDevice.lastCountry && currentCountry && similarDevice.lastCountry !== currentCountry) {
      riskScore += 40;
    }
  }

  /*
    CASE 4:
    Completely new device

    Highest normal device risk
  */
  else {
    riskScore += 40;
  }

  /*
    Country changed from previous account login
    (not just device history)
  */
  if (security.lastLoginCountry && currentCountry && security.lastLoginCountry !== currentCountry
  ) {
    riskScore += 30;
  }

  /*
    IP abuse tracking

    Too many attempts from same IP
    within short time window
  */
  const key = `login:ip:${cleanIp}`;
  const attempts = await redis.incr(key);

  if (attempts === 1) {
    await redis.expire(key, 60);
  }

  // Suspicious repeated login attempts
  if (attempts > 10) {
    riskScore += 60;
  }

  /*
    ADMIN accounts require stricter security
  */
  if (user.role === "ADMIN") {
    riskScore += 20;
  }

  return {
    riskScore,
    location,
    currentCountry,
    existingDevice,
    sameDeviceIdRecord,
    similarDevice,
  };
};

export const handlePasswordFailure = async (user, security) => {
  security.failedLoginAttempts = (security.failedLoginAttempts || 0) + 1;
  await security.save();

  const attempts = security.failedLoginAttempts;

  let delay;
  if (user.role === "ADMIN") {
    delay = Math.min(2000 * Math.pow(2, attempts - 1), 120000);
  } else if (user.role === "DOCTOR") {
    delay = Math.min(1500 * Math.pow(2, attempts - 1), 90000);
  } else {
    delay = Math.min(1000 * Math.pow(2, attempts - 1), 60000);
  }

  await new Promise(resolve => setTimeout(resolve, delay));
  throw new Error("Invalid Credentials");
};

export const resetFailedAttempts = async (security) => {
  if (security.failedLoginAttempts > 0) {
    security.failedLoginAttempts = 0;
    await security.save();
  }
};