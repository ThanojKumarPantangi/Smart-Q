import { decryptApi } from "./audio.api.js";

export const fetchStreamUrl = async (encryptedUrl, preferredBitrate) => {
  if (!encryptedUrl) throw new Error("Missing URL");

  // fallback order (highest → lowest)
  const bitrateOrder = [320, 128, 96, 48, 12];

  // start from preferred bitrate
  const startIndex = bitrateOrder.indexOf(preferredBitrate);
  const bitratesToTry =
    startIndex !== -1
      ? bitrateOrder.slice(startIndex)
      : bitrateOrder;

  for (const bitrate of bitratesToTry) {
    try {
      const res = await decryptApi(encryptedUrl, bitrate);

      if (res?.data?.url) {
        return {
          url: res.data.url,
          bitrate,
        }; 
      }
    } catch (err) {
      console.warn(`Bitrate ${bitrate} failed, trying next...`);
    }
  }

  throw new Error("All bitrate attempts failed");
};