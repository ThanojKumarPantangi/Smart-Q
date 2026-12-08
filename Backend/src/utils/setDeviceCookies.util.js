import crypto from "crypto";


export const setDeviceCookies = (
  res,
  user,
  deviceId,
  deviceSecret
) => {

  const shortUserId = crypto
    .createHash("sha256")
    .update(user._id.toString())
    .digest("hex")
    .slice(0, 8);
  
  const isProd = process.env.NODE_ENV === "production";

  const cookieOptions = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "None" : "Lax",
    maxAge: 1000 * 60 * 60 * 24 * 30,
  };

  res.cookie("deviceId", deviceId, cookieOptions);

  res.cookie(
    `deviceSecret_${shortUserId}`,
    deviceSecret,
    cookieOptions
  );
};

export const getDeviceSecretCookieName = (userId) => {
  const shortUserId = crypto
    .createHash("sha256")
    .update(userId.toString())
    .digest("hex")
    .slice(0, 8);

  return `deviceSecret_${shortUserId}`;
};