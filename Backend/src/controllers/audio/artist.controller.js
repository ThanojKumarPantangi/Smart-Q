import axios from "axios";
import { HEADERS,parseResponse} from "../../config/constants.js";
import { normalizeThumbnail } from "../../utils/Image.utils.js";

const BASE = process.env.BASE_URL;

const COMMON = {
  p: 0,
  n_song: 50,
  n_album: 50,
  sub_type: "",
  category: "",
  sort_order: "",
  includeMetaTags: 0,
  ctx: "web6dot0",
  api_version: 4,
  _format: "json",
  _marker: 0,
};

// helper functions
const extractArtists = (arr = []) =>
  arr.map((a) => a.name).join(", ");

// songs
const normalizeSongs = (songs = []) =>
  songs.slice(0, 10).map((s) => ({
    id: s.id,
    title: s.title,
    subtitle: extractArtists(
      s.more_info?.artistMap?.primary_artists
    ),
    image: normalizeThumbnail(s.image),
    duration: s.more_info?.duration,
    album: s.more_info?.album,
    url: s.perma_url,
    encryptedUrl: s.more_info?.encrypted_media_url,
    hasLyrics: s.more_info?.has_lyrics === "true",
  })
);

// albums / singles / latest
const normalizeAlbums = (items = []) =>
  items.map((a) => ({
    id: a.id,
    title: a.title,
    subtitle: a.subtitle,
    image: normalizeThumbnail(a.image),
    year: a.year,
    url: a.perma_url,
  }));

// playlists
const normalizePlaylists = (items = []) =>
  items.map((p) => ({
    id: p.id,
    title: p.title,
    subtitle: p.subtitle,
    image: normalizeThumbnail(p.image),
    url: p.perma_url,
  }));

// similar artists
const normalizeArtists = (artists = []) =>
  artists.map((a) => ({
    id: a.id,
    name: a.name,
    image: normalizeThumbnail(a.image),
    url: a.perma_url,
  }));


export const getArtistDetails = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Artist token is required",
      });
    }

    const response = await axios.get(BASE, {
      params: {
        ...COMMON,
        __call: "webapi.get",
        token,
        type: "artist",
      },
      headers: HEADERS,
    });


    const artist = parseResponse(response.data);
    
    const cleaned = {
      artist: {
        id: artist?.artistId,
        name: artist?.name,
        image: normalizeThumbnail(artist?.image),
        followers: artist?.follower_count,
      },

      topSongs: normalizeSongs(artist?.topSongs),
      topAlbums: normalizeAlbums(artist?.topAlbums),
      latestRelease: normalizeAlbums(artist?.latest_release),
      singles: normalizeAlbums(artist?.singles),

      playlists: {
        dedicated: normalizePlaylists(
          artist?.dedicated_artist_playlist
        ),
        featured: normalizePlaylists(
          artist?.featured_artist_playlist
        ),
      },

      similarArtists: normalizeArtists(artist?.similarArtists),
    };

    return res.status(200).json({
      success: true,
      data: cleaned,
    });
  } catch (error) {
    console.error("Artist API Error:", error?.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch artist data",
    });
  }
};