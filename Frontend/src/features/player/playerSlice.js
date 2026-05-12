import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  currentSong: null,   // { id, title, thumbnail, encryptedUrl}
  isPlaying: false,
  queue: [],           // for future use
  currentIndex: 0,     // index in queue
  volume: 1,           // 0 to 1
  currentTime: 0,
  duration: 0,
  quality: 128,
  playbackLocked: false,
  sleepTimer: {
    isActive: false,
    endTime: null,   // timestamp (Date.now() + duration)
    remaining: 0     // optional (for UI countdown)
  },
  songCache: {} 
};

const playerSlice = createSlice({
  name: "player",
  initialState,
  reducers: {
    // Set and play a new song
    setCurrentSong: (state, action) => {
      state.currentSong = action.payload;
      state.isPlaying = true;
    },

    // Play
    play: (state) => {
      if (state.currentSong) {
        state.isPlaying = true;
      }
    },

    // Pause
    pause: (state) => {
      state.isPlaying = false;
    },

    setIsPlaying: (state, action) => {
      state.isPlaying = action.payload;
    },

    // Toggle play/pause
    togglePlay: (state) => {
      if (state.currentSong) {
        state.isPlaying = !state.isPlaying;
      }
    },

    // Set queue (future use)
    setQueue: (state, action) => {
      state.queue = action.payload;
      state.currentIndex = 0;
    },

    // Next song (basic version)
    nextSong: (state) => {
      if (state.queue.length > 0) {
        if (state.currentIndex < state.queue.length - 1) {
          state.currentIndex += 1;
          state.currentSong = state.queue[state.currentIndex];
          state.isPlaying = true;
        } else {
          // Last song reached → stop playback
          state.isPlaying = false;
        }
      }
    },

    // Previous song
    prevSong: (state) => {
      if (state.queue.length > 0) {
        if (state.currentIndex > 0) {
          state.currentIndex -= 1;
          state.currentSong = state.queue[state.currentIndex];
          state.isPlaying = true;
        }
        // If already at first song → do nothing
      }
    },

    // Volume control
    setVolume: (state, action) => {
      state.volume = action.payload;
    },

    setCurrentTime: (state, action) => {
      state.currentTime = action.payload;
    },

    setDuration: (state, action) => {
      state.duration = action.payload;
    },

    setQuality: (state, action) => {
      state.quality = action.payload;
    },

    setPlaybackLocked: (state, action) => {
      state.playbackLocked = action.payload;
    },

    setSleepTimer(state, action) {
      const duration = action.payload;

      state.sleepTimer.isActive = true;
      state.sleepTimer.endTime = Date.now() + duration;
      state.sleepTimer.remaining = duration; // important

      localStorage.setItem("sleepTimer", JSON.stringify(state.sleepTimer));
    },

    clearSleepTimer(state) {
      state.sleepTimer.isActive = false;
      state.sleepTimer.endTime = null;
      state.sleepTimer.remaining = 0;

      localStorage.removeItem("sleepTimer");
    },

    updateRemaining(state, action) {
      state.sleepTimer.remaining = action.payload;
    },

    setSongCache: (state, action) => {
      const songs = action.payload;

      songs.forEach((song) => {
        state.songCache[song.id] = song;
      });
    },

    // Reset player
    resetPlayer: (state) => {
      state.isPlaying = false;
      state.queue = [];
      state.currentIndex = 0;
      state.currentSong = null;
    },
  },
});

export const {
  setCurrentSong,
  play,
  pause,
  setIsPlaying,
  togglePlay,
  setQueue,
  nextSong,
  prevSong,
  setVolume,
  setCurrentTime,
  setDuration,
  setQuality,
  setSleepTimer,
  clearSleepTimer,
  updateRemaining,
  setSongCache,
  resetPlayer,
  setPlaybackLocked,
} = playerSlice.actions;

export default playerSlice.reducer;