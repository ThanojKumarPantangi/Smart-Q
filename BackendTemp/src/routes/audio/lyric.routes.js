import { Router } from "express";
import axios from "axios";

import {
  COMMON,
  HEADERS,
  parseResponse,
} from "../../config/constants.js";

import { protect } from "../../middlewares/protectedRoute.middleware.js";
import { validateMusicAccess } from "../../middlewares/validateMusicAccess.middleware.js";

import {
  normalize,
  cleanLyrics,
  detectScript,
  extractArtists,
  extractAlbum,
  formatResponse,
  isSyncedLyrics,
} from "../../utils/lyrics.helper.js";

import {
  MXM_USER_AGENT,
  STATIC_ADV_ID,
  TOKEN_CACHE_TIME,
  randomGuid,
  modelString,
  buildSignedUrl,
} from "../../utils/musixmatch.helper.js";

const router = Router();
const BASE = process.env.BASE_URL;


const scoreMatch = (song, candidate) => {
  let score = 0;

  const track = normalize(song.title);
  const album = extractAlbum(song.subtitle);
  const artists = extractArtists(song.subtitle);
  const duration = Number(song.duration);

  const cTrack = normalize(candidate.trackName || "");
  const cAlbum = normalize(candidate.albumName || "");
  const cArtists = normalize(
    candidate.artistName || ""
  ).split(" ");

  const cDuration = Number(candidate.duration || 0);

  if (track === cTrack) score += 50;

  if (artists.some((a) => cArtists.includes(a))) {
    score += 20;
  }

  if (album && cAlbum.includes(album)) {
    score += 15;
  }

  if (Math.abs(duration - cDuration) <= 3) {
    score += 10;
  }

  if (candidate.syncedLyrics) {
    score += 30;
  }

  const rawLyrics =
    candidate.syncedLyrics ||
    candidate.plainLyrics ||
    "";

  const script = detectScript(
    cleanLyrics(rawLyrics)
  );

  if (song.language === "telugu") {
    if (script === "telugu") score += 40;
    else if (script === "english") score += 10;
  }

  if (song.language === "english") {
    if (script === "english") score += 40;
    else score -= 20;
  }

  return score;
};

/* =========================================================
   TOKEN CACHE
========================================================= */

let cachedUserToken = null;
let tokenCreatedAt = null;

/* =========================================================
   MATCH SCORING HELPER
========================================================= */

async function getUserToken() {
  if (
    cachedUserToken &&
    tokenCreatedAt &&
    Date.now() - tokenCreatedAt < TOKEN_CACHE_TIME
  ) {
    return cachedUserToken;
  }

  const url = buildSignedUrl("token.get", {
    adv_id: STATIC_ADV_ID,
    root: "0",
    sideloaded: "0",
    build_number: "2022090901",
    guid: randomGuid(),
    lang: "en_US",
    model: modelString(),
    timestamp: new Date().toISOString(),
  });

  const response = await axios.get(url, {
    headers: {
      "User-Agent": MXM_USER_AGENT,
      Cookie: "AWSELBCORS=0; AWSELB=0",
    },
    timeout: 10000,
  });

  const token =
    response.data?.message?.body?.user_token ||
    response.data?.message?.body?.user?.user_token;

  if (!token) {
    throw new Error("Musixmatch token not found");
  }

  cachedUserToken = token;
  tokenCreatedAt = Date.now();

  return token;
}

/* ================== MUSIXMATCH ========================== */

async function musixmatchLyrics(song) {
  try {
    const userToken = await getUserToken();

    const title = song.title || "";
    const artist =
      extractArtists(song.subtitle)?.[0] || "";

    const matcherUrl = buildSignedUrl(
      "matcher.track.get",
      {
        q_track: title,
        q_artist: artist,
        usertoken: userToken,
      }
    );

    const matcherResponse = await axios.get(
      matcherUrl,
      {
        headers: {
          "User-Agent": MXM_USER_AGENT,
        },
        timeout: 10000,
      }
    );

    const track =
      matcherResponse.data?.message?.body?.track;

    if (!track) return null;

    /* ---------- RICHSYNC FIRST ---------- */

    if (track.has_richsync) {
      const richsyncUrl = buildSignedUrl(
        "track.richsync.get",
        {
          track_id: track.track_id,
          usertoken: userToken,
        }
      );

      const richsyncResponse = await axios.get(
        richsyncUrl,
        {
          headers: {
            "User-Agent": MXM_USER_AGENT,
          },
          timeout: 10000,
        }
      );

      const richsync =
        richsyncResponse.data?.message?.body?.richsync;

      if (richsync?.richsync_body) {
        try {
          const parsed = JSON.parse(
            richsync.richsync_body
          );

          const syncedLyrics = parsed
            .map((line) => {
              const seconds = Number(
                line.ts || 0
              );

              const mins = String(
                Math.floor(seconds / 60)
              ).padStart(2, "0");

              const secs = String(
                (seconds % 60).toFixed(2)
              ).padStart(5, "0");

              const text =
                line.x ||
                line.l ||
                line.text ||
                "";

              if (!text.trim()) return null;

              return `[${mins}:${secs}] ${text}`;
            })
            .filter(Boolean)
            .join("\n");

          if (syncedLyrics) {
            return formatResponse({
              lyrics: syncedLyrics,
              type: "synced",
              source: "musixmatch",
              id: track.track_id,
            });
          }
        } catch (err) {
          console.log(
            "Richsync parse failed:",
            err.message
          );
        }
      }
    }

    /* ---------- SUBTITLE FALLBACK ---------- */

    if (track.has_subtitles) {
      const subtitleUrl = buildSignedUrl(
        "track.subtitle.get",
        {
          track_id: track.track_id,
          subtitle_format: "mxm",
          usertoken: userToken,
        }
      );

      const subtitleResponse = await axios.get(
        subtitleUrl,
        {
          headers: {
            "User-Agent": MXM_USER_AGENT,
          },
          timeout: 10000,
        }
      );

      const subtitle =
        subtitleResponse.data?.message?.body?.subtitle;

      if (subtitle?.subtitle_body) {
        return formatResponse({
          lyrics: subtitle.subtitle_body,
          type: "synced",
          source: "musixmatch",
          id: track.track_id,
        });
      }
    }

    /* ---------- PLAIN FALLBACK ---------- */

    const plainLyrics =
      track?.lyrics?.lyrics_body || null;

    if (plainLyrics) {
      return formatResponse({
        lyrics: plainLyrics,
        type: "plain",
        source: "musixmatch",
        id: track.track_id,
      });
    }

    return null;
  } catch (err) {
    console.log(
      "Musixmatch failed:",
      err.message
    );
    return null;
  }
}

/* ================== LRCLIB  ========================== */

async function lrclibLyrics(song) {
  try {
    const query = encodeURIComponent(song.title);

    const { data } = await axios.get(
      `https://lrclib.net/api/search?q=${query}`
    );

    if (!data?.length) return null;

    /* =========================
       FILTER BY LANGUAGE FIRST
    ========================= */

    const filtered = data.filter((c) => {
      const rawLyrics =
        c.syncedLyrics ||
        c.plainLyrics ||
        "";

      const script = detectScript(
        cleanLyrics(rawLyrics)
      );

      if (song.language === "telugu") {
        return (
          script === "telugu" ||
          script === "english"
        );
      }

      if (song.language === "english") {
        return script === "english";
      }

      return true;
    });

    const candidates =
      filtered.length > 0
        ? filtered
        : data;

    /* =========================
       SCORE MATCHING
    ========================= */

    const scored = candidates.map((c) => ({
      ...c,
      score: scoreMatch(song, c),
    }));

    scored.sort(
      (a, b) => b.score - a.score
    );

    const best = scored[0];

    if (!best) return null;

    /* =========================
       RETURN BEST RESULT
    ========================= */

    if (best.syncedLyrics) {
      return formatResponse({
        lyrics: best.syncedLyrics,
        type: "synced",
        source: "lrclib",
        id: best.id,
      });
    }

    if (best.plainLyrics) {
      return formatResponse({
        lyrics: best.plainLyrics,
        type: "plain",
        source: "lrclib",
        id: best.id,
      });
    }

    return null;
  } catch (err) {
    console.log(
      "LRCLIB failed:",
      err.message
    );

    return null;
  }
}

/* =================== OTHER SOURCES ========================== */

async function OtherLyrics(song) {
  try {
    if (!song?.has_lyrics) return null;

    const lyricsId =
      song.more_info?.lyrics_id || song.id;

    const response = await axios.get(BASE, {
      params: {
        __call: "lyrics.getLyrics",
        lyrics_id: lyricsId,
        ...COMMON,
      },
      headers: HEADERS,
    });

    if (!response?.data) return null;

    const data = parseResponse(response.data);
    const rawLyrics = data?.lyrics || "";

    if (!rawLyrics) return null;

    return formatResponse({
      lyrics: rawLyrics,
      type: isSyncedLyrics(rawLyrics)
        ? "synced"
        : "plain",
      source: "other",
      id: lyricsId,
    });
  } catch (err) {
    console.log(
      err.message
    );
    return null;
  }
}

/* =========================================================
   1. Musixmatch
   2. LRCLIB
   3. OTHER SOURCES
========================================================= */

router.post(
  "/",
  ...protect("PATIENT"),
  validateMusicAccess,
  async (req, res) => {
    try {
      const song = req.body;

      /* ---------- 1. MUSIXMATCH ---------- */

      // const musixmatch =
      //   await musixmatchLyrics(song);

      // if (musixmatch?.lyrics) {
      //   return res.json(musixmatch);
      // }

      /* ---------- 2. LRCLIB ---------- */

      const lrclib =
        await lrclibLyrics(song);

      if (lrclib?.lyrics) {
        return res.json(lrclib);
      }

      /* ---------- 3. OTHER SOURCES ---------- */

      const sv =
        await OtherLyrics(song);

      if (sv?.lyrics) {
        return res.json(sv);
      }

      return res.json({
        lyrics: null,
        type: "none",
        source: null,
        id: null,
        script: "unknown",
      });
    } catch (err) {
      console.error(err);

      return res.status(500).json({
        error: "Lyrics fetch failed",
      });
    }
  }
);

export default router;