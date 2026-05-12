import { useAppDispatch, useAppSelector } from "../app/hooks.js";
import {
  toggleTheme,
  setTheme,
} from "../features/theme/themeSlice.js";

export const useTheme = () => {
  const dispatch = useAppDispatch();

  const theme = useAppSelector((state) => state.theme.theme);

  const handleToggleTheme = () => {
    dispatch(toggleTheme());
  };

  const handleSetTheme = (value) => {
    dispatch(setTheme(value));
  };

  return {
    theme,
    toggleTheme: handleToggleTheme,
    setTheme: handleSetTheme,
  };
};