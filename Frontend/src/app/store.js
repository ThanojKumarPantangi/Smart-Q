import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import playerReducer from "../features/player/playerSlice";
import playlistReducer from "../features/playlist/playlistSlice";
import recentReducer from "../features/recent/recentSlice";
import themeReducer from "../features/theme/themeSlice"
import queueReducer from "../features/queue/queueSlice";
// import consultationReducer from "../features/consultation/consultationSlice";
// import mediaReducer from "../features/media/mediaSlice";

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
    player: playerReducer,
    playlist: playlistReducer,
    recent: recentReducer,
    queue: queueReducer,
    // consultation: consultationReducer,
    // media: mediaReducer,
  },
});