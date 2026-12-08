import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import themeReducer from "../features/theme/themeSlice"
import queueReducer from "../features/queue/queueSlice";

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
    queue: queueReducer,
  },
});