import mongoose from "mongoose";

const recentSchema = new mongoose.Schema(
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

    playedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt automatically
  }
);

// Prevent duplicate song per user
recentSchema.index({ userId: 1, songId: 1 }, { unique: true });

// Fast recent sorting
recentSchema.index({ userId: 1, playedAt: -1 });

export default mongoose.model("Recent", recentSchema);