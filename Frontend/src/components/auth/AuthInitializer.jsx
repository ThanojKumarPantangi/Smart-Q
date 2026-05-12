import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setUser,
  clearUser,
  finishAuthLoading,
} from "../../features/auth/authSlice";
import { useSocket } from "../../hooks/useSocket.js";

const AuthInitializer = () => {
  const dispatch = useDispatch();

  const { user, loading } = useSelector((state) => state.auth);
  const theme = useSelector((state) => state.theme.theme);

  const { connectSocket, disconnectSocket } = useSocket();

  /* ================= THEME ================= */

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );
  }, [theme]);

  /* ================= AUTH RESTORE ================= */

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      dispatch(setUser(JSON.parse(savedUser)));
    } else {
      dispatch(clearUser());
    }

    dispatch(finishAuthLoading());
  }, []);

  /* ================= SOCKET ================= */

  useEffect(() => {
    if (loading) return;

    if (!user) {
      disconnectSocket();
      return;
    }

    connectSocket();
  }, [user, loading, connectSocket, disconnectSocket]);

  return null;
};

export default AuthInitializer;