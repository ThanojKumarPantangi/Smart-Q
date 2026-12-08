import Device from "../../models/auth/device.model.js";

export const updateDeviceRecord = async (
  user,
  deviceId,
  cleanIp,
  userAgent,
  existingDevice,
  sameDeviceIdRecord,
  similarDevice,
  currentCountry,
  deviceSecret,
) => {
  let deviceSecretHash = deviceSecret;

  /*
    Case 1: Exact trusted device match
    â†’ normal update
  */
  if (existingDevice) {
    existingDevice.lastIp = cleanIp;
    existingDevice.lastCountry = currentCountry || null;
    existingDevice.lastUsedAt = new Date();

    await existingDevice.save();
    return;
  }

  /*
    Case 2: Similar device exists and is NOT trusted
    â†’ safe to reuse + bind new device identity
  */
  if (similarDevice && !similarDevice.isTrusted) {
    similarDevice.lastIp = cleanIp;
    similarDevice.lastCountry = currentCountry || null;
    similarDevice.lastUsedAt = new Date();

    similarDevice.deviceId = deviceId;
    similarDevice.deviceSecretHash = deviceSecretHash;

    await similarDevice.save();
    return;
  }

  /*
    Case 3: Same deviceId exists
    but deviceSecret is missing / invalid
    â†’ do NOT create duplicate
    â†’ force re-verification
  */

  if (sameDeviceIdRecord) {
    sameDeviceIdRecord.lastIp = cleanIp;
    sameDeviceIdRecord.lastCountry = currentCountry || null;
    sameDeviceIdRecord.lastUsedAt = new Date();
    sameDeviceIdRecord.userAgent = userAgent;

    // force re-verification
    sameDeviceIdRecord.isTrusted = false;
    sameDeviceIdRecord.trustExpiresAt = null;

    // refresh secret binding
    sameDeviceIdRecord.deviceSecretHash = deviceSecretHash;
    sameDeviceIdRecord.revoked = false;

    await sameDeviceIdRecord.save();
    return;
  }

  /*
    Case 4:
    Completely new device
    â†’ create fresh record
  */
  await Device.create({
    user: user._id,
    deviceId,
    userAgent,
    lastIp: cleanIp,
    lastCountry: currentCountry || null,
    lastUsedAt: new Date(),
    revoked: false,
    deviceSecretHash,
    isTrusted: false,
    trustExpiresAt: null,
  });
};