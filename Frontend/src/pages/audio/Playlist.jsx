import React from 'react';
import {useNavigate} from "react-router-dom"
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Trash2, ListMusic, Search, Clock } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { removeFromPlaylist, addToPlaylist } from '@/features/playlist/playlistSlice';
import { removePlaylistApi } from "@/api/playlist.api.js";
import { showToast } from '@/utils/toastBus.js';
import { setCurrentSong, setQueue } from '@/features/player/playerSlice.js';
import {mapSong} from "@/utils/mapSong.js";
import {formatTime} from "@/utils/formatTime.js"
import WaveformLoader from "@/components/music/WaveformLoader";

// --- ANIMATION VARIANTS ---
const pageVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5 } }
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } }
};

export default function Playlist() {
  const playlistSongs = useAppSelector(state => state.playlist.songs); 
  const songcache = useAppSelector(state => state.player.songCache)
  const { currentSong, isPlaying }=useAppSelector(state=>state.player);
  
  const dispatch = useAppDispatch();
  const navigate=useNavigate();

  const PLAYLIST_SONGS = Array.isArray(playlistSongs)
    ? playlistSongs.map(mapSong)
    : [];

  const handleRemove = async (song) => {
    if (!song?.id) return;

    showToast({
      type: "info",
      message: "Removing from playlist...",
    });

    try {
      dispatch(removeFromPlaylist(song.id));

      const res = await removePlaylistApi(song.id);

      showToast({
        type: "success",
        message:
          res?.data?.message || "Removed from playlist successfully.",
      });
    } catch (error) {
      dispatch(addToPlaylist(song));

      showToast({
        type: "error",
        message:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to remove from playlist.",
      });
    }
  };

  async function handlePlay(song) {
    if (!song) return;

    showToast({
      type: "info",
      message: "Fetching song...",
    });

    try {
      dispatch(setCurrentSong(song));

      showToast({
        type: "success",
        message: "Song loaded!",
      });
    } catch (error) {
      showToast({
        type: "error",
        message:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to play song",
      });
    }
  }

  const handlePlayAll = () => {
    if (PLAYLIST_SONGS.length === 0) return;

    dispatch(setQueue(PLAYLIST_SONGS));          
    dispatch(setCurrentSong(PLAYLIST_SONGS[0]));
  };

  return (
    <div className="min-h-screen w-full bg-white dark:bg-neutral-950 font-sans text-neutral-900 dark:text-neutral-50 selection:bg-indigo-500/30 transition-colors duration-200">
      {/* Subtle Background Mesh Gradient */}
      <div className="pointer-events-none fixed top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute -top-[10%] left-[20%] h-[600px] w-[600px] rounded-full bg-emerald-100 dark:bg-emerald-900/10 mix-blend-multiply dark:mix-blend-screen blur-[120px] transition-colors duration-500" />
        <div className="absolute bottom-[10%] right-[5%] h-[400px] w-[400px] rounded-full bg-indigo-100 dark:bg-indigo-900/10 mix-blend-multiply dark:mix-blend-screen blur-[120px] transition-colors duration-500" />
      </div>

      <motion.main 
        variants={pageVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto max-w-7xl px-4 py-12 pb-34 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-10">
          
          {/* 1. Header Section */}
          <header className="flex items-end justify-between border-b border-neutral-200 dark:border-neutral-800 pb-6 transition-colors duration-200">
            {/* Left: Playlist Info */}
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-indigo-600 shadow-lg shadow-indigo-500/20">
                <ListMusic className="h-8 w-8 text-white" />
              </div>
              
              <div className="flex flex-col gap-1">
                <h1 className="text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white transition-colors duration-200">
                  Your Playlist
                </h1>
                <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 transition-colors duration-200">
                  {PLAYLIST_SONGS.length > 0
                    ? `${PLAYLIST_SONGS.length} saved songs`
                    : "No songs yet"}
                </p>
              </div>
            </div>
            {/* Right: Play All Button */}
            {PLAYLIST_SONGS.length > 0 && (
              <button
                onClick={handlePlayAll}
                className="flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95"
              >
                <Play className="h-4 w-4 fill-current" />
                Play All
              </button>
            )}
          </header>

          {/* 2. Conditional Rendering: Grid or Empty State */}
          {PLAYLIST_SONGS.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="
                grid gap-4
                grid-cols-2
                sm:grid-cols-2
                md:grid-cols-3
                lg:grid-cols-4
                xl:grid-cols-5
              "
            >
              <AnimatePresence mode="popLayout">
                {PLAYLIST_SONGS.map((song) => (
                  <motion.div
                    key={song.id}
                    layout
                    variants={itemVariants}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    className="
                      group relative flex w-full cursor-pointer flex-col gap-3
                      rounded-2xl border border-neutral-200/60
                      bg-white/50 p-2 sm:p-3
                      transition-all duration-300
                      hover:bg-white hover:shadow-xl hover:shadow-emerald-500/10
                      dark:border-white/[0.05]
                      dark:bg-neutral-900/40
                      dark:hover:bg-neutral-800/80
                    "
                  >
                    {/* Thumbnail Container */}
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl shadow-sm bg-neutral-200 dark:bg-neutral-800">
                      <img
                        src={song.thumbnail}
                        alt={song.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />

                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 md:group-hover:opacity-100" />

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
                          className="
                            flex items-center justify-center rounded-full
                            bg-emerald-500 text-white shadow-lg
                            shadow-emerald-500/30 transition-colors
                            hover:bg-emerald-400
                            h-9 w-9 sm:h-10 sm:w-10 lg:h-11 lg:w-11
                          "
                          aria-label={`Play ${song.title}`}
                        >
                          {currentSong?.id === song.id && isPlaying ? (
                            <WaveformLoader className="h-4 sm:h-5" />
                          ) : (
                            <Play className="ml-0.5 h-4 w-4 sm:h-5 sm:w-5 fill-current" />
                          )}
                        </motion.button>
                      </div>
                    </div>

                    {/* Song Info */}
                    <div className="flex flex-col gap-1 px-1">
                      <div className="flex items-start justify-between gap-2">
                        {/* Text Info */}
                        <div className="min-w-0 flex-1 pt-0.5">
                          <h3 className="line-clamp-1 text-sm sm:text-[15px] font-bold text-neutral-900 dark:text-neutral-50">
                            {song.title}
                          </h3>

                          <div className="mt-1 flex items-center gap-1.5 text-[11px] sm:text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                            <Clock className="h-3 w-3" />
                            <span>{formatTime(songcache[song.id]?.duration)}</span>
                          </div>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(song);
                          }}
                          className="
                            group/btn relative rounded-full
                            p-1.5 sm:p-2
                            text-neutral-400 transition-colors
                            hover:bg-red-50 hover:text-red-500
                            dark:text-neutral-500
                            dark:hover:bg-red-500/10
                            dark:hover:text-red-400
                          "
                          title="Remove from playlist"
                          aria-label="Remove song"
                        >
                          <Trash2 className="h-4 w-4 sm:h-4.5 sm:w-4.5 transition-transform group-hover/btn:scale-110" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            // Empty State - Modernized
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, type: "spring", damping: 25 }}
              className="flex w-full flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 bg-white/50 px-6 py-24 text-center shadow-sm backdrop-blur-sm transition-colors duration-300 dark:border-neutral-800 dark:bg-neutral-900/30"
            >
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-100 shadow-inner transition-colors duration-300 dark:bg-neutral-800/80">
                <ListMusic className="h-10 w-10 text-neutral-400 transition-colors duration-300 dark:text-neutral-500" />
              </div>
              <h2 className="mb-2 text-2xl font-bold tracking-tight text-neutral-900 transition-colors duration-300 dark:text-white">
                Your playlist is empty 🎧
              </h2>
              <p className="mb-8 max-w-sm text-[15px] text-neutral-500 transition-colors duration-300 dark:text-neutral-400">
                You haven&apos;t added any songs yet. Start exploring and build the perfect collection.
              </p>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={()=>navigate('/patient/music/search')}
                className="flex items-center gap-2.5 rounded-full bg-neutral-900 px-7 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-neutral-900/20 transition-all hover:bg-neutral-800 dark:bg-white dark:text-black dark:shadow-white/10 dark:hover:bg-neutral-200"
              >
                <Search className="h-4.5 w-4.5" />
                Browse Music
              </motion.button>
            </motion.div>
          )}

        </div>
      </motion.main>
    </div>
  );
}