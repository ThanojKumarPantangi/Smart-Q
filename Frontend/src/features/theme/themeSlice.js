import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  theme: localStorage.getItem("theme") || "light",
};

const themeSlice = createSlice({
  name: "theme",
  initialState,

  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === "light" ? "dark" : "light";

      localStorage.setItem("theme", state.theme);

      document.documentElement.classList.toggle(
        "dark",
        state.theme === "dark"
      );
    },

    setTheme: (state, action) => {
      state.theme = action.payload;

      localStorage.setItem("theme", action.payload);

      document.documentElement.classList.toggle(
        "dark",
        action.payload === "dark"
      );
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;

export default themeSlice.reducer;