import { randomUUID } from "crypto";

export const normalize = (str) =>
  str
    ?.toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim();

export const cleanLyrics = (text) => {
  if (!text) return "";

  return text
    .replace(/\[\d{2}:\d{2}(\.\d{1,3})?\]/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .trim();
};

export const detectScript = (text) => {
  if (!text) return "unknown";

  let teluguChars = 0;
  let latinChars = 0;

  for (const char of text) {
    const code = char.charCodeAt(0);

    if (code >= 0x0c00 && code <= 0x0c7f) teluguChars++;
    else if (
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122)
    ) latinChars++;
  }

  if (teluguChars === 0 && latinChars === 0) {
    return "unknown";
  }

  return teluguChars > latinChars
    ? "telugu"
    : "english";
};

export const isSyncedLyrics = (lyrics) =>
  /\[\d{2}:\d{2}(\.\d{1,3})?\]/.test(lyrics || "");

export const extractArtists = (subtitle) => {
  if (!subtitle) return [];

  return subtitle
    .split("-")[0]
    .split(",")
    .map((a) => normalize(a));
};

export const extractAlbum = (subtitle) =>
  normalize(subtitle?.split("-")[1] || "");

export const formatResponse = ({
  lyrics,
  type,
  source,
  id,
}) => {
  if (!lyrics) {
    return {
      lyrics: null,
      type: "none",
      source: null,
      id: null,
      script: "unknown",
    };
  }

  return {
    lyrics,
    type,
    source,
    id: id || randomUUID(),
    script: detectScript(cleanLyrics(lyrics)),
  };
};