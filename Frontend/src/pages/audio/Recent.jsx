import { motion, AnimatePresence } from 'framer-motion';
import { History, Play, Clock, Search, MoreHorizontal } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/app/hooks.js';
import { setCurrentSong, setQueue } from '@/features/player/playerSlice.js';
import {mapSong} from "@/utils/mapSong.js";
import {formatTime} from "@/utils/formatTime.js"
import WaveformLoader from "@/components/music/WaveformLoader";

// --- ANIMATION VARIANTS ---
const pageVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4 } }
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
};

export default function Recent() {
  const recentSongs = useAppSelector(state => state.recent.songs);
  const songcache = useAppSelector(state => state.player.songCache)
  const { currentSong, isPlaying }=useAppSelector(state=>state.player);
  const dispatch = useAppDispatch();

  const RECENT_SONGS = Array.isArray(recentSongs)
      ? recentSongs.map(mapSong)
      : [];

  async function handlePlay(song) {
    if(!song) return;
    dispatch(setCurrentSong(song));
  }

  const handlePlayAllRecent = () => {
    if (RECENT_SONGS.length === 0) return;

    dispatch(setQueue(RECENT_SONGS));
    dispatch(setCurrentSong(RECENT_SONGS[0]));
  };

  return (
    <div className="min-h-screen w-full bg-white dark:bg-neutral-950 font-sans text-neutral-900 dark:text-neutral-50 selection:bg-indigo-500/30 transition-colors duration-200">
      {/* Subtle Background Mesh Gradient */}
      <div className="pointer-events-none fixed top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-[10%] -left-[10%] h-[500px] w-[500px] rounded-full bg-blue-100 dark:bg-blue-900/10 mix-blend-multiply dark:mix-blend-screen blur-[120px] transition-colors duration-500" />
        <div className="absolute bottom-[20%] right-[10%] h-[400px] w-[400px] rounded-full bg-purple-100 dark:bg-purple-900/10 mix-blend-multiply dark:mix-blend-screen blur-[120px] transition-colors duration-500" />
      </div>

      <motion.main 
        variants={pageVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto max-w-4xl px-4 py-12 pb-24 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-8">
          
          {/* 1. Header Section */}
          <header className="flex items-end justify-between border-b border-neutral-200 dark:border-neutral-800 pb-6 transition-colors duration-200">

            {/* Left: Info */}
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-md transition-colors duration-200">
                <History className="h-6 w-6 text-indigo-600 dark:text-indigo-400 transition-colors duration-200" />
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white transition-colors duration-200">
                  Recently Played
                </h1>
                <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 transition-colors duration-200">
                  {RECENT_SONGS.length > 0
                    ? "Your recently played tracks"
                    : "No recent activity"}
                </p>
              </div>
            </div>

            {/* Right: Play All */}
            {RECENT_SONGS.length > 0 && (
              <button
                onClick={handlePlayAllRecent}
                className="flex items-center gap-2 rounded-full bg-indigo-600 dark:bg-indigo-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-indigo-700 dark:hover:bg-indigo-400 hover:scale-105 active:scale-95"
              >
                <Play className="h-4 w-4 fill-current" />
                Play All
              </button>
            )}

          </header>

          {/* 2. Conditional Rendering: List or Empty State */}
          {RECENT_SONGS.length > 0 ? (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="flex flex-col gap-2"
            >
              <AnimatePresence mode="popLayout">
                {RECENT_SONGS.map((song) => (
                  <motion.div
                    key={song.id}
                    layout
                    variants={itemVariants}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    whileHover={{ scale: 1.01 }}
                    className="group relative flex items-center gap-4 rounded-xl p-3 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900/80 hover:shadow-lg cursor-pointer border border-transparent hover:border-neutral-300 dark:hover:border-neutral-800"
                  >
                    {/* Thumbnail & Play Overlay */}
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-neutral-200 dark:bg-neutral-800 shadow-sm transition-colors duration-200">
                      <img
                        src={song.thumbnail}
                        alt={song.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                      {/* Desktop Hover Play Overlay */}
                      <div
                        className={`
                          absolute inset-0 flex items-center justify-center
                          backdrop-blur-[2px] transition-all duration-300

                          ${
                            currentSong?.id === song.id && isPlaying
                              ? "bg-black/40 opacity-100"
                              : "bg-black/40 opacity-0 group-hover:opacity-100"
                          }
                        `}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlay(song);
                          }}
                          className="flex items-center justify-center"
                          aria-label={`Play ${song.title}`}
                        >
                          {currentSong?.id === song.id && isPlaying ? (
                            <div className="rounded-full bg-white/20 p-2">
                              <WaveformLoader className="h-5" />
                            </div>
                          ) : (
                            <Play className="h-6 w-6 fill-white text-white ml-0.5" />
                          )}
                        </button>
                      </div>
                    </div>
                    
                    {/* Song Info */}
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                      {/* Title + Mobile Play Button */}
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-base font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {song.title}
                        </h3>

                        {/* Mobile Play Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlay(song);
                          }}
                          className="
                            flex sm:hidden
                            h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-full
                            bg-indigo-500 text-white
                            shadow-md
                            hover:bg-indigo-400
                            transition-all
                          "
                          aria-label={`Play ${song.title}`}
                        >
                          {currentSong?.id === song.id && isPlaying ? (
                            <WaveformLoader className="h-4" />
                          ) : (
                            <Play className="h-4 w-4 ml-0.5 fill-current" />
                          )}
                        </button>
                      </div>

                      {/* Artist */}
                      <p className="truncate text-sm text-neutral-500 dark:text-neutral-400 transition-colors">
                        {song.artist}
                      </p>
                    </div>
                    
                    {/* Time Indicator & Actions (Desktop/Tablet) */}
                    <div className="hidden sm:flex items-center gap-6 pr-2 text-neutral-400 dark:text-neutral-500 transition-colors">
                      <div className="flex items-center gap-1.5 text-xs font-medium">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{formatTime(songcache[song.id]?.duration)}</span>
                      </div>
                      <button className="opacity-0 group-hover:opacity-100 transition-all p-2 hover:text-neutral-900 dark:hover:text-white rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800">
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Time Indicator (Mobile) */}
                    <div className="flex sm:hidden items-center pr-1 text-xs text-neutral-500 dark:text-neutral-500 transition-colors">
                      {song.time}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            // Empty State
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, type: 'spring', damping: 20 }}
              className="flex w-full flex-col items-center justify-center rounded-3xl border border-dashed border-neutral-300 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/20 px-6 py-24 text-center backdrop-blur-sm mt-4 transition-colors duration-200"
            >
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-neutral-200 dark:bg-neutral-900 shadow-inner border border-neutral-300 dark:border-neutral-800/50 transition-colors duration-200">
                <History className="h-10 w-10 text-neutral-400 dark:text-neutral-600 transition-colors duration-200" />
              </div>
              <h2 className="mb-2 text-2xl font-bold tracking-tight text-neutral-900 dark:text-white transition-colors duration-200">No recently played songs 🎧</h2>
              <p className="mb-8 max-w-sm text-neutral-600 dark:text-neutral-400 transition-colors duration-200">
                Start listening to music, and your history will seamlessly appear right here.
              </p>
              
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 rounded-full bg-indigo-600 dark:bg-indigo-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-colors hover:bg-indigo-700 dark:hover:bg-indigo-400"
              >
                <Search className="h-4 w-4" />
                Explore Music
              </motion.button>
            </motion.div>
          )}

        </div>
      </motion.main>
    </div>
  );
}