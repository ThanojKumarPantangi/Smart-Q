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
      try {
        dispatch(setUser(JSON.parse(savedUser)));
      } catch (error) {
        console.error("Invalid saved user:", error);
        localStorage.removeItem("user");
        dispatch(clearUser());
      }
    } else {
      dispatch(clearUser());
    }

    dispatch(finishAuthLoading());
  }, [dispatch]);

  /* ================= SOCKET ================= */

  useEffect(() => {
    if (loading) return;

    if (user?.id) {
      connectSocket();
    } else {
      disconnectSocket();
    }
  }, [ user?.id,loading,connectSocket,disconnectSocket ]);

  return null;
};

export default AuthInitializer;