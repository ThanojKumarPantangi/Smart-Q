import axios from "axios";
import SongDetail from "../../models/SongDetail.model.js";
import { COMMON, HEADERS,parseResponse,EXPIRY_TIME } from "../../config/constants.js";

import { normalizeArtists } from "../../utils/mapSongData.js";
import {normalizeThumbnail} from "../../utils/Image.utils.js"

const BASE = process.env.BASE_URL;

export const streamAudioService = async (url, range) => {
  if (!url) {
    throw { status: 400, message: "Missing url" };
  }

  const response = await axios({
    method: "GET",
    url,
    responseType: "stream",
    headers: {
      ...HEADERS,
      ...(range && { Range: range }) // PASS RANGE HERE
    },
    validateStatus: () => true,
  });

  //  ACCEPT BOTH 200 AND 206
  if (response.status !== 200 && response.status !== 206) {
    throw {
      status: response.status,
      message: "Failed to fetch audio",
    };
  }

  return response;
};

export const getSongDetailsService = async (songId, premtoken) => {
  if (!songId || !premtoken) {
    throw { status: 400, message: "Missing songId or premtoken" };
  }

  // Step 1: Check DB FIRST
  const existing = await SongDetail.findOne({ songId });

  if (existing) {
    return {
      source: "cache",
      data: existing,
    };
  }

  const token = premtoken;

  // Step 2: Fetch from 
  const response = await axios.get(BASE, {
    params: {
      ...COMMON,
      __call: "webapi.get",
      token,
      type: "song",
    },
    headers: HEADERS,
  });

  const data = parseResponse(response.data);
  const song =
  data?.songs?.[0] || data?.data?.[0];

  if (!song) {
    throw { status: 404, message: "Song not found" };
  }

  // Step 3: Format properly 
  const formatted = {
    // identity
    songId: song.id,

    // basic info
    title: song.title,
    subtitle: song.subtitle,
    type: song.type,
    language: song.language,
    year: song.year,

    // media
    image: normalizeThumbnail(song.image),
    perma_url: song.perma_url,

    // stats
    play_count: song.play_count,
    explicit_content: song.explicit_content,

    // album + label
    album: song.more_info?.album,
    album_id: song.more_info?.album_id,
    album_url: song.more_info?.album_url,
    label: song.more_info?.label,
    label_id: song.more_info?.label_id,
    copyright_text: song.more_info?.copyright_text,

    // song details
    duration: song.more_info?.duration,
    release_date: song.more_info?.release_date,
    is_dolby_content: song.more_info?.is_dolby_content,
    has_lyrics: song.more_info?.has_lyrics,
    lyrics_snippet: song.more_info?.lyrics_snippet,

    //streaming-related
    encrypted_media_url: song.more_info?.encrypted_media_url,
    encrypted_drm_media_url: song.more_info?.encrypted_drm_media_url,

    // artists (structured)
    primary_artists: normalizeArtists(
      song?.more_info?.artistMap?.primary_artists
    ),

    featured_artists: normalizeArtists(
      song?.more_info?.artistMap?.featured_artists
    ),

    all_artists: normalizeArtists(
      song?.more_info?.artistMap?.artists
    ),
    // rights
    rights: {
      code: song.more_info?.rights?.code,
      cacheable: song.more_info?.rights?.cacheable,
      delete_cached_object: song.more_info?.rights?.delete_cached_object,
      reason: song.more_info?.rights?.reason,
    },

    // cache metadata
    fetchedAt: new Date(),
  };

  // Step 4: Save
  await SongDetail.create(formatted);

  return {
    source: "api",
    data: formatted,
  };
};

export const decryptUrlService = async (url,bitrate) => {
  if (!url) {
    throw { status: 400, message: "Missing encrypted url" };
  }

  const allowedBitrates = [12, 48, 96, 128, 320];

  const safeBitrate = allowedBitrates.includes(Number(bitrate))
    ? Number(bitrate)
    : 64;

  // Step 1: Fix corruption
  let cleanUrl = url.trim();

  // '+' → space bug fix
  cleanUrl = cleanUrl.replace(/ /g, "+");

  // Step 2: Encode safely
  const encodedUrl = encodeURIComponent(cleanUrl);

  const response = await axios.get(BASE, {
    params: {
      ...COMMON,
      __call: "song.generateAuthToken",
      url: encodedUrl,
      bitrate:safeBitrate,
    },
    headers: HEADERS,
  });

  const data = parseResponse(response.data);

  const authUrl =
    data?.auth_url ||
    data?.data?.auth_url ||
    data?.data?.[0]?.auth_url;

  if (!authUrl) {
    throw {
      status: 500,
      message: "Failed to generate auth token",
      raw: data,
    };
  }

  return { url: authUrl };
};