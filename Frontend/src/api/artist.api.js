import api from "./axios";

export const getArtistDetailsApi = (token) => {
  return api.get(`/api/artist/${token}`);
};