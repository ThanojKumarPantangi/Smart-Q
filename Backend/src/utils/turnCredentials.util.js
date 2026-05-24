import crypto from "crypto";

export const generateTurnCredentials = (userId) => {
  const ttl = 60 * 60;
  const unixTime = Math.floor(Date.now() / 1000) + ttl;

  const username = `${unixTime}:${userId}`;

  const credential = crypto
    .createHmac("sha1", process.env.TURN_SECRET)
    .update(username)
    .digest("base64");

  return {
    username,
    credential,
    ttl,
  };
};