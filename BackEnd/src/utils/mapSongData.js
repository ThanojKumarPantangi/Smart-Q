import { normalizeThumbnail } from './Image.utils.js';

export function mapSongData(song) {

  // Validation
  if (!(song.id || song.songId) || !song.title || !song.encryptedUrl || !song.thumbnail) {
    return {
      message: "Missing required fields",
    };
  }
  return {
    message:"All fields are valid",
    songId: song.id || song.songId,
    title: song.title,
    subtitle: song.subtitle,
    thumbnail: normalizeThumbnail(song.thumbnail),
    album: song.album,
    year: song.year,
    language: song.language,
    duration: song.duration,
    perma_url: song.perma_url,
    play_count: song.play_count,
    has_lyrics: song.has_lyrics,
    lyrics_snippet: song.lyrics_snippet,
    encryptedUrl: song.encryptedUrl,
    artists: song?.artists?.map((a) => ({
        id: a.id,
        name: a.name,
        image: normalizeThumbnail(a.image),
        perma_url: a.perma_url,
      })) || []
  };
}

export function normalizeArtists(artists = []) {
  return artists.map((a) => ({
    id: a.id,
    name: a.name,
    role: a.role,
    image: normalizeThumbnail(a.image),
    perma_url: a.perma_url,
  }));
}