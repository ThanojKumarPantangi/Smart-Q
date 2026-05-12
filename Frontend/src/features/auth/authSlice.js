import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

/* ================= LOGOUT ================= */
export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (err) {
      // Ignore backend logout failure
    }

    localStorage.removeItem("user");

    return null;
  }
);

/* ================= INITIAL STATE ================= */
const initialState = {
  user: null,
  loading: true,
};

/* ================= SLICE ================= */

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {

    /* ---------- SET USER ---------- */
    setUser: (state, action) => {
      state.user = action.payload;
      state.loading = false;

      localStorage.setItem(
        "user",
        JSON.stringify(action.payload)
      );
    },

    /* ---------- CLEAR USER ---------- */
    clearUser: (state) => {
      state.user = null;
      state.loading = false;

      localStorage.removeItem("user");
    },

    /* ---------- FINISH AUTH LOADING ---------- */
    finishAuthLoading: (state) => {
      state.loading = false;
    },
  },

  extraReducers: (builder) => {
    builder

      /* ---------- LOGOUT ---------- */

      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.loading = false;
      });
  },
});

/* ================= EXPORTS ================= */

export const {
  setUser,
  clearUser,
  finishAuthLoading,
} = authSlice.actions;

export default authSlice.reducer;