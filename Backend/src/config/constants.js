export const MAX_AUDIO_CACHE_DOCS = 100;
export const MAX_RECENTLY_PLAYED = 20;
export const MAX_PLAYLIST_ITEMS = 30;

export const EXPIRY_TIME = 1000 * 60 * 20;

export const COMMON = {
  _format: "json",
  _marker: "0",
  api_version: "4",
  ctx: "web6dot0",
};

export const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
  Referer: process.env.REFERER_URL,
  Origin: process.env.ORIGIN_URL,
  Accept: "*/*",
};

export const parseResponse = (data) => {
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }
  return data;
};
