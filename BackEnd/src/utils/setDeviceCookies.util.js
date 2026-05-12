export const setDeviceCookies = (res, deviceId, deviceSecret) => {
  const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    maxAge: 1000 * 60 * 60 * 24 * 30,
  };

  res.cookie("deviceId", deviceId, cookieOptions);
  res.cookie("deviceSecret", deviceSecret, cookieOptions);
};