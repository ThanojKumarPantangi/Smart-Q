import mongoose from "mongoose";

const artistSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    role: String,
    image: String,
    type: String,
    perma_url: String,
  },
  { _id: false }
);

const songDetailSchema = new mongoose.Schema({
  // identity
  songId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },

  // basic info
  title: String,
  subtitle: String,
  type: String,
  language: String,
  year: String,

  // media
  image: String,
  perma_url: String,

  // stats
  play_count: String,
  explicit_content: String,

  // album + label
  album: String,
  album_id: String,
  album_url: String,
  label: String,
  label_id: String,
  copyright_text: String,

  //song details
  duration: String,
  release_date: String,
  is_dolby_content: Boolean,
  has_lyrics: String,
  lyrics_snippet: String,

  // streaming-related (optional but useful)
  encrypted_media_url: String,
  encrypted_drm_media_url: String,

  // artists (structured)
  primary_artists: [artistSchema],
  featured_artists: [artistSchema],
  all_artists: [artistSchema],

  // rights
  rights: {
    code: String,
    cacheable: String,
    delete_cached_object: String,
    reason: String,
  },

  // caching metadata
  fetchedAt: {
    type: Date,
    default: Date.now,
  },
});

songDetailSchema.index(
  { fetchedAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 7 }
);

const SongDetail = mongoose.model("SongDetail", songDetailSchema);

export default SongDetail;