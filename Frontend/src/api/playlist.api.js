import api from "./axios";

export function addPlaylistApi(song) {
  return api.post("/api/playlist", song);
}

export function getPlaylistApi() {
  return api.get("/api/playlist");
}

export function removePlaylistApi(songId) {
  return api.delete(`/api/playlist/${songId}`);
}