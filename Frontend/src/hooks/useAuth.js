import { useAppDispatch, useAppSelector } from "../app/hooks.js";
import {  logoutUser } from "../features/auth/authSlice.js";

export const useAuth = () => {
  const dispatch = useAppDispatch();

  const { user, loading } = useAppSelector((state) => state.auth);

  const logout = async () => {
    await dispatch(logoutUser());
  };

  return {
    user,
    loading,
    logout,
  };
};