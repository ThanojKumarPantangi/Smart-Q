import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export const fetchSongLyrics = async (song) => {
  if (!song || !song.title) {
    throw new Error("Invalid song data");
  }

  try {
    const streamUrl = `${API_BASE_URL}/api/lyrics`;

    const response = await axios.post(
      streamUrl,
      song,
      {
        withCredentials: true, 
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching lyrics:", error);
    throw error;
  }
};