import mongoose from "mongoose";

const playlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    songId: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    subtitle: String,

    artists: {
      type: [
        {
          id: String,
          name: String,
          image: String,
          perma_url: String,
        }
      ],
      default: [],
    },

    album: String,

    year: String,

    language: String,

    duration: String,

    thumbnail: {
      type: String,
      required: true,
    },

    perma_url: String,

    play_count: String,

    has_lyrics: Boolean,

    lyrics_snippet: String,

    encryptedUrl: {
      type: String,
      required: true,
    },

    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate songs per user (correct way)
playlistSchema.index({ userId: 1, songId: 1 }, { unique: true });

// Fast fetch user playlist (optional but useful)
playlistSchema.index({ userId: 1, addedAt: -1 });

const Playlist = mongoose.model("Playlist", playlistSchema);

export default Playlist;