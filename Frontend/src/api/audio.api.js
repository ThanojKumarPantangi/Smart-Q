import api from "./axios";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export function decryptApi(encryptedUrl, bitrate) {
  return api.get("/api/audio/decrypt", {
    params: {
      url: encryptedUrl,
      bitrate,
    },
  });
}

export const getStreamUrl = (url) => {
  const streamUrl = `${API_BASE_URL}/api/audio/stream?url=${encodeURIComponent(url)}`;

  return streamUrl;
};

export const getSongDetails = (songId, premtoken) => {
  return api.get("/api/audio/details", {
    params: {
      songId,
      premtoken,
    },
  });
}