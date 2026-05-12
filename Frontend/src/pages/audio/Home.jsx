import React, { useEffect } from "react";
import he from "he";
import { motion } from "framer-motion";
import {
  Search,
  Play,
  User,
  Music,
  Music2,
  Stethoscope,
  Activity,
  Users,
  Clock3,
  ChevronRight,
} from "lucide-react";
import { useAppSelector, useAppDispatch } from "@/app/hooks.js";
import { getRecentSongs } from "@/api/recent.api.js";
import { getPlaylistApi } from "@/api/playlist.api.js";
import {
  fetchPlaylistStart,
  fetchPlaylistSuccess,
  fetchPlaylistFailure,
} from "@/features/playlist/playlistSlice.js";
import {
  fetchRecentStart,
  fetchRecentSuccess,
  fetchRecentFailure,
} from "@/features/recent/recentSlice.js";
import { setCurrentSong, setSongCache } from "@/features/player/playerSlice.js";
import { useNavigate } from "react-router-dom";
import { getImageBySize } from "@/utils/getImageBySize.js";
import { mapSong } from "@/utils/mapSong.js";
import { showToast } from "../../utils/toastBus";
import { useSocket } from "@/hooks/useSocket";
import WaveformLoader from "@/components/music/WaveformLoader";

// --- ANIMATION VARIANTS ---
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
};

const pageVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5 } },
};

// --- COMPONENTS ---
const SongCard = ({ song }) => {
  const dispatch = useAppDispatch();
  const { songCache } = useAppSelector((state) => state.player);
  const { currentSong, isPlaying } = useAppSelector((state) => state.player);

  const handlePlay = (song) => {
    dispatch(setCurrentSong(song));
  };

  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="group relative flex w-full cursor-pointer flex-col gap-3 overflow-hidden rounded-3xl border border-sky-200/80 bg-white/80 p-3 shadow-[0_10px_30px_-18px_rgba(14,165,233,0.35)] backdrop-blur-md transition-all duration-300 hover:border-sky-300 hover:bg-white hover:shadow-[0_18px_45px_-20px_rgba(14,165,233,0.45)] dark:border-sky-900/40 dark:bg-slate-950/70 dark:hover:bg-slate-900"
    >
      <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-sky-400 via-cyan-400 to-emerald-400 opacity-70" />

      {/* Thumbnail Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl ring-1 ring-sky-100 dark:ring-sky-900/40 shadow-sm">
        <img
          src={song.thumbnail}
          alt={song.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Clinical-style soft overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/0 to-sky-500/10 opacity-0 transition-opacity duration-300 md:group-hover:opacity-100" />

        {/* Play Button */}
        <div
          className={`
            absolute bottom-2 right-2 flex items-center justify-center
            transition-all duration-300
            ${
              currentSong?.id === song.id && isPlaying
                ? "opacity-100 translate-y-0"
                : "md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
            }
          `}
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              handlePlay(song);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/30 transition-colors hover:from-sky-400 hover:to-cyan-400"
            aria-label={`Play ${song.title}`}
          >
            {currentSong?.id === song.id && isPlaying ? (
              <WaveformLoader className="h-4 sm:h-5" />
            ) : (
              <Play className="ml-1 h-5 w-5 fill-current" />
            )}
          </motion.button>
        </div>

      </div>

      {/* Song Info */}
      <div className="flex flex-col px-1 pb-1">
        <h3 className="line-clamp-1 text-[15px] font-semibold tracking-tight text-slate-900 transition-colors dark:text-slate-50">
          {song.title}
        </h3>
        <p className="line-clamp-1 mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors">
          {songCache[song.id]?.artists?.[0]?.name || "Unknown Artist"}
        </p>
      </div>
    </motion.div>
  );
};

const SkeletonCard = () => (
  <div className="flex flex-col gap-3 rounded-3xl border border-sky-100 bg-white/70 p-3 animate-pulse transition-colors dark:border-sky-900/30 dark:bg-slate-950/50">
    <div className="aspect-square w-full rounded-2xl bg-sky-100/70 dark:bg-slate-800/70 transition-colors" />
    <div className="flex flex-col gap-2 px-1 pb-1">
      <div className="h-4 w-3/4 rounded bg-sky-100/80 dark:bg-slate-800/70 transition-colors" />
      <div className="h-3 w-1/2 rounded bg-sky-100/80 dark:bg-slate-800/70 transition-colors" />
    </div>
  </div>
);

const SongSection = ({ title, songs, accent = "sky" }) => {
  const accentMap = {
    sky: "from-sky-500 to-cyan-500",
    emerald: "from-emerald-500 to-teal-500",
    indigo: "from-indigo-500 to-violet-500",
  };

  return (
    <motion.section variants={itemVariants} className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        
        {/* Title and Badge Side-by-Side Wrapper */}
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white transition-colors">
              {title}
            </h2>
            {/* Rounded Icon/Badge for the length */}
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 text-sm font-bold text-sky-700 shadow-sm dark:bg-sky-900/30 dark:text-sky-400">
              {songs.length}
            </div>
          </div>
          
          <div
            className={`mt-2 h-0.5 w-28 rounded-full bg-gradient-to-r ${
              accentMap[accent] || accentMap.sky
            }`}
          />
        </div>
      </div>

      {songs.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
        >
          {songs.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sky-200 bg-white/70 px-6 py-14 text-center shadow-sm backdrop-blur transition-colors dark:border-sky-900/40 dark:bg-slate-950/50">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-cyan-100 shadow-inner dark:from-sky-950 dark:to-cyan-950">
            <Stethoscope className="h-8 w-8 text-sky-600 dark:text-sky-300" />
          </div>
          <p className="text-sm font-semibold text-slate-800 transition-colors dark:text-slate-100">
            No patients in this queue yet
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 transition-colors dark:text-slate-400">
            Once items are added to your recent list or saved queue, they will
            appear here in a clean hospital-style dashboard.
          </p>
        </div>
      )}
    </motion.section>
  );
};

export default function Home() {
  const dispatch = useAppDispatch();

  const { isConnected } = useSocket();

  const { songs: recentSongs, isLoading } = useAppSelector(
    (state) => state.recent
  );
  const { songs: playlistSongs } = useAppSelector((state) => state.playlist);

  const RECENT_SONGS = Array.isArray(recentSongs)
    ? recentSongs.map(mapSong)
    : [];

  const PLAYLIST_SONGS = Array.isArray(playlistSongs)
    ? playlistSongs.map(mapSong)
    : [];

  const hasRecentSongs = RECENT_SONGS.length > 0;
  const hasPlaylistSongs = PLAYLIST_SONGS.length > 0;

  const navigate = useNavigate();

  const username = useAppSelector((state) => state.auth.user.name?.toUpperCase());

  // Synchronous greeting calculation - fixes the cascading render issue
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const greeting = getGreeting();

  useEffect(() => {
    const normalizeSongs = (songs = []) => {
      const previewData =
        songs.map((song) => ({
          id: song.songId,
          title: he.decode(song?.title || ""),
          thumbnail: getImageBySize(song.thumbnail, "500x500"),
          encryptedUrl: song?.encryptedUrl,
        })) || [];

      const fullSongs =
        songs.map((item) => {
          const { songId, artists, ...rest } = item;

          return {
            id: songId,
            artists: artists?.length
              ? artists.map((a) => ({
                  id: a.id,
                  name: a.name,
                  image: getImageBySize(a.image, "500x500"),
                  perma_url: a.perma_url,
                }))
              : [],
            ...rest,
          };
        }) || [];

      return {
        previewData,
        fullSongs,
      };
    };

    const fetchLibraryData = async () => {
      try {
        dispatch(fetchRecentStart());
        dispatch(fetchPlaylistStart());

        const [recentRes, playlistRes] = await Promise.all([
          getRecentSongs(),
          getPlaylistApi(),
        ]);

        // Recent songs
        const recentRaw = recentRes?.data?.recent || [];
        const {
          previewData: recentData,
          fullSongs: recentSongs,
        } = normalizeSongs(recentRaw);

        // Playlist songs
        const playlistRaw = playlistRes?.data?.playlist || [];
        const {
          previewData: playlistData,
          fullSongs: playlistSongs,
        } = normalizeSongs(playlistRaw);

        // Merge cache and remove duplicates by id
        const mergedCacheMap = new Map();

        [...recentSongs, ...playlistSongs].forEach((song) => {
          if (!mergedCacheMap.has(song.id)) {
            mergedCacheMap.set(song.id, song);
          }
        });

        const mergedCache = Array.from(mergedCacheMap.values());

        dispatch(setSongCache(mergedCache));
        dispatch(fetchRecentSuccess(recentData));
        dispatch(fetchPlaylistSuccess(playlistData));
      } catch (err) {
        const errorMessage =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch library data";

        showToast({
          type: "error",
          message: errorMessage,
        });

        dispatch(fetchRecentFailure(errorMessage));
        dispatch(fetchPlaylistFailure(errorMessage));
      }
    };

    fetchLibraryData();
  }, [username, dispatch]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-cyan-50/30 to-emerald-50/30 font-sans text-slate-900 selection:bg-sky-500/20 transition-colors duration-200 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 dark:text-slate-50">
      {/* Subtle background mesh */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-[18%] -left-[10%] h-[520px] w-[520px] rounded-full bg-sky-200/60 blur-[120px] transition-colors duration-500 dark:bg-sky-900/20" />
        <div className="absolute top-[8%] right-[4%] h-[420px] w-[420px] rounded-full bg-emerald-200/50 blur-[120px] transition-colors duration-500 dark:bg-emerald-900/10" />
        <div className="absolute bottom-[4%] left-[30%] h-[360px] w-[360px] rounded-full bg-cyan-200/40 blur-[120px] transition-colors duration-500 dark:bg-cyan-900/10" />
      </div>

      <motion.main
        variants={pageVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-8"
        >
          {/* Header Section */}
          <motion.header
            variants={itemVariants}
            className="rounded-3xl border border-sky-100 bg-white/70 p-5 shadow-[0_14px_50px_-30px_rgba(14,165,233,0.35)] backdrop-blur-md dark:border-sky-900/40 dark:bg-slate-950/60"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex flex-col gap-3">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-100 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:border-sky-900/40 dark:bg-sky-950/60 dark:text-sky-300">
                  <Stethoscope className="h-3.5 w-3.5" />
                  Smart Q Music
                </div>

                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white transition-colors">
                    {greeting}
                  </h1>
                  <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors">
                    Welcome back, {username}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold shadow-sm ${
                    isConnected
                      ? "border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "border-red-100 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-950/50 dark:text-red-300"
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                  {isConnected ? "Connected" : "Disconnected"}
                </div>
                <button
                  onClick={() => navigate("/patient/music/search")}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/15 transition hover:scale-[1.02] hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                >
                  <Search className="h-4 w-4" />
                  Search
                </button>
              </div>
            </div>

            
          </motion.header>

          {/* Divider */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-sky-200 to-transparent dark:via-sky-900/50" />

          {/* Skeletons or Content */}
          {isLoading ? (
            <motion.div variants={containerVariants} className="flex flex-col gap-10">
              <div className="flex flex-col gap-4">
                <div className="h-7 w-56 rounded-md bg-sky-100/80 dark:bg-slate-900 animate-pulse transition-colors" />
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {[...Array(5)].map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="h-7 w-56 rounded-md bg-sky-100/80 dark:bg-slate-900 animate-pulse transition-colors" />
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {[...Array(5)].map((_, i) => (
                    <SkeletonCard key={`t-${i}`} />
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div variants={containerVariants} className="flex flex-col gap-10">
              {/* Recently Played */}
              {hasRecentSongs && (
                <SongSection title="Recent Consultations" songs={RECENT_SONGS} accent="sky" />
              )}

              {/* Saved Queue */}
              {hasPlaylistSongs && <SongSection title="Saved Queue" songs={PLAYLIST_SONGS} accent="emerald" />}

              {/* No Songs */}
              {!hasPlaylistSongs && !hasRecentSongs && (
                <motion.div
                  variants={itemVariants}
                  initial="hidden"
                  animate="show"
                  exit="hidden"
                  className="flex min-h-[58vh] flex-col items-center justify-center px-6 text-center"
                >
                  <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-cyan-100 shadow-inner ring-1 ring-sky-200/70 dark:from-sky-950 dark:to-cyan-950 dark:ring-sky-900/40">
                    <Music2 className="h-12 w-12 text-sky-600 dark:text-sky-300" />
                  </div>

                  <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    Nothing in the queue yet
                  </h2>

                  <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    Items you add to your queue or open recently will appear here
                  </p>

                  <button
                    onClick={() => navigate("/search")}
                    className="mt-8 inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:scale-105 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                  >
                    <Search className="h-4 w-4" />
                    Open search
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </motion.div>
      </motion.main>
    </div>
  );
}