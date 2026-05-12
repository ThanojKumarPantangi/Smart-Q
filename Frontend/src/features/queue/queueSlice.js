import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: null,
};

const tokenSlice = createSlice({
  name: "queue",
  initialState,
  reducers: {
    setToken(state, action) {
      state.token = action.payload;
    },

    clearToken(state) {
      state.token = null;
      sessionStorage.removeItem("doctorName");
    },

    markTokenCalled(state, action) {
      const { tokenId, doctorName } = action.payload;

      if (!state.token || state.token._id !== tokenId) return;

      state.token = {
        ...state.token,
        doctorName,
        status: "CALLED",
      };

      sessionStorage.setItem("doctorName", doctorName);
    },

    markTokenSkipped(state, action) {
      const { tokenId } = action.payload;

      if (!state.token || state.token._id !== tokenId) return;

      state.token = null;
      sessionStorage.removeItem("doctorName");
    },

    markTokenCompleted(state, action) {
      const { tokenId } = action.payload;

      if (!state.token || state.token._id !== tokenId) return;

      state.token = null;
      sessionStorage.removeItem("doctorName");
    },

    updateQueuePosition(state, action) {
      const {
        tokenId,
        minMinutes,
        maxMinutes,
        patientsAhead,
      } = action.payload;

      if (!state.token || state.token._id !== tokenId) return;

      state.token = {
        ...state.token,
        waitingCount:
          typeof patientsAhead === "number"
            ? patientsAhead
            : state.token.waitingCount,

        minMinutes:
          typeof minMinutes === "number"
            ? minMinutes
            : state.token.minMinutes,

        maxMinutes:
          typeof maxMinutes === "number"
            ? maxMinutes
            : state.token.maxMinutes,
      };
    },
  },
});

export const {
  setToken,
  clearToken,
  markTokenCalled,
  markTokenSkipped,
  markTokenCompleted,
  updateQueuePosition,
} = tokenSlice.actions;

export default tokenSlice.reducer;