import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import api from "@/api/axios";
import {
  setCurrentTime,
  setDuration,
  nextSong,
  prevSong,
  setQuality,
  clearSleepTimer,
  updateRemaining,
  setIsPlaying,
} from "../features/player/playerSlice";

import he from "he";
import { addRecentSongApi } from "../api/recent.api.js";
import {
  addToRecent,
  removeFromRecent,
  fetchRecentSuccess,
} from "../features/recent/recentSlice.js";

import { fetchStreamUrl } from "../api/streamService.js";
import { getStreamUrl } from "../api/audio.api.js";
import { showToast } from "../utils/toastBus.js";

export default function useAudio() {
  const audioRef = useRef(null);

  const dispatch = useAppDispatch();

  const {
    currentSong,
    isPlaying,
    volume,
    quality,
    songCache,
    sleepTimer,
    currentTime,
    playbackLocked
  } = useAppSelector((state) => state.player);

  const recent = useAppSelector((state) => state.recent.songs);
  const recentRef = useRef(recent);
  const prevSongRef = useRef(null);

  /**
   * Mount Audio At Once
   */
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      // console.log("Persistent Audio instance created");
    }
  }, []);

  useEffect(() => {
    recentRef.current = recent;
  }, [recent]);

  /**
   * Reset Player
   */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // destroy only when previous song existed
    // and now became null
    if (prevSongRef.current && !currentSong) {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute("src");
      audio.load();
    }

    prevSongRef.current = currentSong;
  }, [currentSong]);

  /**
   * Audio Load
   */
  useEffect(() => {
    let isActive = true;
    const audio = audioRef.current;

    if (!audio || !currentSong?.encryptedUrl) return;

    const updateMediaSession = (song) => {
      if (!("mediaSession" in navigator) || !song) return;

      navigator.mediaSession.metadata = new MediaMetadata({
        title: song.title || "Unknown Song",
        artist: song.artist || "Smart Q",
        album: "Smart Q Music",
        artwork: [
          {
            src: song.thumbnail || "/default-cover.png",
            sizes: "512x512",
            type: "image/jpeg",
          },
        ],
      });

      navigator.mediaSession.setActionHandler("play", async () => {
        try {
          await audio.play();
          dispatch(setIsPlaying(true));
        } catch {
          // 
        }
      });

      navigator.mediaSession.setActionHandler("pause", () => {
        audio.pause();
        dispatch(setIsPlaying(false));
      });

      navigator.mediaSession.setActionHandler("nexttrack", () => {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute("src");
        audio.src = "";
        audio.load();

        dispatch(setIsPlaying(false));
        dispatch(nextSong());
      });

      navigator.mediaSession.setActionHandler("previoustrack", () => {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute("src");
        audio.src = "";
        audio.load();

        dispatch(setIsPlaying(false));
        dispatch(prevSong());
      });
    };

    const loadAudio = async () => {
      try {
        audio.pause();
        audio.currentTime = 0;

        /* FULL OLD SOURCE DESTROY */
        audio.removeAttribute("src");
        audio.src = "";
        audio.load();

        /* ================= FETCH FRESH STREAM URL ================= */

        const newRawUrl = await fetchStreamUrl(
          currentSong.encryptedUrl,
          quality
        );

        if (!isActive) return;

        /* ================= UPDATE QUALITY IF BACKEND CHANGED ================= */

        if (newRawUrl.bitrate !== quality) {
          dispatch(setQuality(newRawUrl.bitrate));
        }

        /* ================= INITIAL STREAM LOAD ================= */

        const streamUrl = getStreamUrl(newRawUrl.url);

        audio.src = streamUrl;
        audio.preload = "auto";
        updateMediaSession(currentSong);
        audio.load();

        /* ================= TOKEN EXPIRY + AUTO REFRESH ================= */

        audio.onerror = async () => {
          try {
            console.log(
              "Audio stream failed. Trying refresh token..."
            );

            // Refresh expired auth cookie
            await api.post("/api/auth/refresh");

            // Force fresh request 
            const refreshedStreamUrl = `${getStreamUrl(
              newRawUrl.url
            )}&t=${Date.now()}`;

            audio.src = refreshedStreamUrl;
            audio.preload = "auto";
            audio.load();

            if (isPlaying) {
              await audio.play().catch(() => {});
            }
          } catch (refreshError) {
            console.error(
              "Refresh failed. Redirecting to login...",
              refreshError
            );

            // Full cleanup on failed refresh
            localStorage.removeItem("user");
            sessionStorage.clear();

            await api.post("/api/auth/logout");

            window.location.href = "/login";
          }
        };

        /* ================= AUTO PLAY AFTER LOAD ================= */

        audio.onloadedmetadata = () => {
          if (isPlaying) {
            audio.play().catch(() => {});
          }
        };
      } catch (err) {
        console.error("Audio load failed:", err);
      }
    };

    loadAudio();

    return () => {
      isActive = false;
    };
  }, [currentSong?.id, quality, dispatch]);

  /**
   * Add to recent after 5 seconds
   */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    let added = false;

    const handleTimeUpdate = () => {
      if (audio.currentTime >= 5 && !added) {
        added = true;

        if (recentRef.current.some((s) => s.id === currentSong.id)) return;

        dispatch(addToRecent(currentSong));

        (async () => {
          try {
            if (songCache[currentSong?.id]) {
              const response = await addRecentSongApi(
                songCache[currentSong?.id]
              );

              const data =
                response.data?.recent?.map((song) => ({
                  id: song.songId,
                  title: he.decode(song?.title || ""),
                  thumbnail: song.thumbnail,
                  encryptedUrl: song?.encryptedUrl,
                })) || [];

              if (data.length) {
                dispatch(fetchRecentSuccess(data));
              }
            }
          } catch {
            if (currentSong?.id) {
              dispatch(removeFromRecent(currentSong.id));
            }
          }
        })();
      }
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, [currentSong?.id, dispatch, songCache]);

  /**
   * Sleep timer
   */
  useEffect(() => {
    if (!sleepTimer?.isActive || !sleepTimer?.endTime) return;

    const interval = setInterval(() => {
      const remaining = sleepTimer.endTime - Date.now();

      if (remaining <= 0) {
        const audio = audioRef.current;

        if (audio) {
          audio.pause();
        }

        dispatch(setIsPlaying(false));
        dispatch(clearSleepTimer());
      } else {
        dispatch(updateRemaining(remaining));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [sleepTimer?.isActive, sleepTimer?.endTime, dispatch]);

  /**
   * Play / Pause
   */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    // Prevent playback if locked
    if (playbackLocked) {
      audio.pause();
      dispatch(setIsPlaying(false));
      showToast({
        type: "info",
        message: "Music playback is disabled. Your consultation is ready.",
      });
      return;
    }

    if (isPlaying) {
      audio.play().catch((err) => {
        console.warn("Play failed:", err);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentSong, playbackLocked, dispatch]);


  /**
   * Volume
   */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
  }, [volume]);

  /**
   * SEEK from Redux
   * PlayerBar updates Redux only
   * AudioEngine syncs real audio.currentTime
   */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (Math.abs((audio.currentTime || 0) - (currentTime || 0)) > 1) {
      audio.currentTime = currentTime || 0;
    }
  }, [currentTime]);

  /**
   * Audio events -> Redux
   */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      dispatch(setCurrentTime(audio.currentTime || 0));
    };

    const setMeta = () => {
      dispatch(setDuration(audio.duration || 0));
    };

    const handleEnd = () => {
      dispatch(setIsPlaying(false));
      dispatch(nextSong());
    };

    const handlePlay = () => {
      dispatch(setIsPlaying(true));
    };

    const handlePause = () => {
      dispatch(setIsPlaying(false));
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", setMeta);
    audio.addEventListener("ended", handleEnd);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", setMeta);
      audio.removeEventListener("ended", handleEnd);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, [dispatch]);


  /**
   * Quality change only through Redux
   */
  const handleQualityChange = (newQuality) => {
    dispatch(setQuality(newQuality));
  };

  return {
    handleQualityChange,
  };
}