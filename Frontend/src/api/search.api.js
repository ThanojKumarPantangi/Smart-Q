import api from "./axios";

export function searchApi(query, signal) {
  return api.get(`/api/search?q=${encodeURIComponent(query)}`, {
    signal,
  });
}