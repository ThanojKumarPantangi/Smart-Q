import api from "./axios";

export const getRecentSongs = () => {
  return api.get(`/api/recent`);
};

export const addRecentSongApi = (song) => {
  return api.post(`/api/recent`, song);
};
