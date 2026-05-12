import React, { useState, useEffect } from 'react';
import he from "he";
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, Heart, Play, X, Music, SearchX, Loader2, Plus, MoreVertical } from 'lucide-react';
import useDebounce from '@/hooks/useDebounce.js';
import { searchApi } from '@/api/search.api.js';
import { addPlaylistApi } from "@/api/playlist.api.js";
import { showToast } from '@/utils/toastBus.js';
import {extractToken} from "@/utils/tokenExtract.js"
import { formatTime } from "@/utils/formatTime.js";
import { useNavigate } from "react-router-dom";
import { useAppDispatch,useAppSelector } from '@/app/hooks.js';
import { setCurrentSong,setSongCache } from '@/features/player/playerSlice.js';
import { addToPlaylist, removeFromPlaylist } from '@/features/playlist/playlistSlice.js';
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
  hidden: { opacity: 0, y: 15, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 30 } },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
};

const fadeStateVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
};

// --- COMPONENTS ---

const SongCard = ({ song, isOpen, setOpenId }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const open = isOpen;
  const { currentSong, isPlaying }=useAppSelector(state=>state.player);
  
  const getArtistNames = (artists) =>
  artists?.map(a => he.decode(a.name)).join(", ") || "Unknown";

  async function handlePlay(song) {
    if (!song) return;

    showToast({
      type: "info",
      message: "Fetching song...",
    });

    try {
      const songData = {
        id: song?.id,
        title: he.decode(song?.title || ""),
        thumbnail: song?.thumbnail,
        encryptedUrl: song?.encryptedUrl,
      };

      dispatch(setCurrentSong(songData));
      dispatch(setSongCache(Array.isArray(song) ? song : [song]));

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

  async function handleAddToPlaylist(song) {
    if (!song) return;

    showToast({
      type: "info",
      message: "Adding to playlist...",
    });

    try {
      const songData = {
        id: song?.id,
        title: he.decode(song?.title || ""),
        thumbnail: song?.thumbnail,
        encryptedUrl: song?.encryptedUrl,
      };

      dispatch(addToPlaylist(songData));

      const res = await addPlaylistApi(song);

      showToast({
        type: "success",
        message:
          res?.data?.message || "Added to playlist",
      });
    } catch (error) {
      dispatch(removeFromPlaylist(song?.id));

      showToast({
        type: "error",
        message:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to add song",
      });
    }
  }

  const handleSong = (id,url) => {
    const token = extractToken(url);
    navigate(`/patient/music/song/${id}/${token}`);
  }

  return (
    <motion.div
      layout
      variants={itemVariants}
      onHoverStart={() => setOpenId(song.id)}
      onHoverEnd={() => setOpenId(null)}
      onClick={() => setOpenId(open ? null : song.id)}
      className="w-full"
    >
      <div className="flex items-center justify-between w-full rounded-[2rem] 
        bg-white/60 dark:bg-neutral-900/60 backdrop-blur-md
        border border-neutral-200/50 dark:border-neutral-800/50
        px-4 sm:px-6 py-3 
        cursor-pointer hover:bg-neutral-100 dark:hover:bg-neutral-800 
        transition-all shadow-sm hover:shadow-md"
      >
        {/* LEFT */}
        <div className="flex items-center gap-4 overflow-hidden">
          <div
            className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full shadow-sm cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              handleSong(song.id,song.perma_url);
            }}
          >
            <img
              src={song.thumbnail || "/fallback.jpg"}
              alt={he.decode(song.title)}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
            />
          </div>

          <div className="flex flex-col overflow-hidden pr-4">
            <p className="text-base font-semibold truncate text-neutral-900 dark:text-neutral-100">
              {he.decode(song.title)}
            </p>
            {/* Updated Artist & Duration row */}
            <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
              <span className="truncate">{getArtistNames(song.artists)}</span>
              {song.duration && (
                <>
                  <span className="text-[10px]">•</span>
                  <span className="shrink-0">{formatTime(song.duration)}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* RIGHT */}
        <AnimatePresence mode="wait">
          {!open && !(currentSong?.id === song.id && isPlaying) ? (
            <motion.div
              key="closed"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="pl-2"
            >
              <MoreVertical className="h-5 w-5 text-neutral-400" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center gap-2 sm:gap-4 pr-1"
            >
              {/* PLAY */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlay(song);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 hover:bg-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-400 dark:hover:bg-indigo-500/30 transition-colors"
                title="Play"
              >
                {currentSong?.id === song.id && isPlaying ? (
                  <WaveformLoader className="h-4" />
                ) : (
                  <Play className="h-5 w-5 ml-0.5" />
                )}
              </button>

              {/* ADD */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToPlaylist(song);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 transition-colors"
                title="Add to Playlist"
              >
                <Plus className="h-5 w-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Fixed Skeleton to match the row layout of the songs
const SkeletonCard = () => (
  <div className="flex items-center w-full gap-4 rounded-[2rem] bg-neutral-100/50 dark:bg-neutral-900/30 border border-neutral-200/50 dark:border-neutral-800/30 px-4 sm:px-6 py-3 animate-pulse">
    <div className="h-14 w-14 rounded-full bg-neutral-200 dark:bg-neutral-800 shrink-0" />
    <div className="flex flex-col gap-2 w-full">
      <div className="h-4 w-48 rounded-md bg-neutral-200 dark:bg-neutral-800" />
      <div className="h-3 w-32 rounded-md bg-neutral-200 dark:bg-neutral-800" />
    </div>
    <div className="h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-800 shrink-0 ml-auto" />
  </div>
);

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [openId, setOpenId] = useState(null);
  const debouncedQuery = useDebounce(query, 500);

  const handleClearSearch = () => {
    setQuery('');
    setResults([]);
    setIsLoading(false);
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim() === '') {
      handleClearSearch();
    }
  };

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);

    const fetchSongs = async () => {
      try {
        if (debouncedQuery.length < 4) return;
        const res = await searchApi(debouncedQuery, controller.signal);
        const items = res?.data || [];

        const formattedSongs = items.map((song) => ({
          id: song.id,
          title: song.title,
          subtitle: song.subtitle,
          thumbnail: song.image.replace(/\d+x\d+/, "500x500"),
          album: song.more_info?.album,
          year: song.year,
          perma_url:song.perma_url,
          language:song.language,
          play_count:song.play_count,
          has_lyrics:song.more_info?.has_lyrics,
          lyrics_snippet:song.more_info?.lyrics_snippet,
          encryptedUrl: song.more_info?.encrypted_media_url,
          duration: song.more_info?.duration,
          artists: song.more_info?.artistMap?.primary_artists?.length
            ? song.more_info.artistMap.primary_artists.map((a) => ({
                id: a.id,
                name: a.name,
                image: a.image.replace(/\d+x\d+/, "500x500"),
                perma_url: a.perma_url,
              }))
            : []
        }));

        setResults(formattedSongs);

      } catch (err) {
        showToast({
          type: "error",
          message:
            err?.response?.data?.message ||
            err?.message ||
            "Failed to fetch recent songs",
        });
        if (err.name !== "AbortError") {
          console.error(err);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchSongs();

    return () => controller.abort();
  }, [debouncedQuery]);

  return (
    <div className="min-h-screen w-full bg-[#fcfcfc] dark:bg-neutral-950 font-sans text-neutral-900 dark:text-neutral-50 selection:bg-indigo-500/30 transition-colors duration-200">
      {/* Subtle Background Mesh Gradient */}
      <div className="pointer-events-none fixed top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute -top-[10%] left-[50%] -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-fuchsia-100/50 dark:bg-fuchsia-900/10 mix-blend-multiply dark:mix-blend-screen blur-[120px] transition-colors duration-500" />
        <div className="absolute top-[20%] right-[-10%] h-[400px] w-[400px] rounded-full bg-indigo-100/50 dark:bg-indigo-900/10 mix-blend-multiply dark:mix-blend-screen blur-[120px] transition-colors duration-500" />
      </div>

      <motion.main
        variants={pageVariants}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-10">
          
          {/* 1. Header Section */}
          <header className="flex flex-col items-center text-center gap-2 pt-4">
            <h1 className="text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white transition-colors">Search</h1>
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 transition-colors">Find your favorite songs and artists</p>
          </header>

          {/* 2. Search Input */}
          <div className="mx-auto w-full max-w-2xl">
            <div className="group relative flex items-center rounded-full bg-white dark:bg-neutral-900/60 p-1.5 border border-neutral-200 dark:border-neutral-800 shadow-sm transition-all focus-within:bg-white dark:focus-within:bg-neutral-900 focus-within:border-indigo-500/50 focus-within:ring-4 focus-within:ring-indigo-500/10 hover:border-neutral-300 dark:hover:border-neutral-700">
              <div className="pl-4 pr-2 text-neutral-400 group-focus-within:text-indigo-600 dark:group-focus-within:text-indigo-400 transition-colors">
                <SearchIcon className="h-5 w-5" />
              </div>
              <input
                type="text"
                value={query}
                onChange={handleInputChange}
                placeholder="Search songs, artists..."
                className="w-full bg-transparent py-3 pr-4 text-base font-medium text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none transition-colors"
                autoComplete="off"
              />
              
              {/* Clear Button */}
              <AnimatePresence>
                {query && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={handleClearSearch}
                    className="mr-2 rounded-full p-2 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* 3. Conditional Rendering Area (Centered using max-w-3xl) */}
          <div className="mx-auto w-full max-w-3xl min-h-[400px]">
            <AnimatePresence mode="wait">
              
              {/* State A: Initial (No search yet) */}
              {!isLoading && debouncedQuery.length < 4 && (
                <motion.div
                  key="initial"
                  variants={fadeStateVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="flex h-full flex-col items-center justify-center pt-16 text-center"
                >
                  <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white dark:bg-neutral-900/50 border border-neutral-100 dark:border-neutral-800/50 shadow-sm transition-colors">
                    <Music className="h-8 w-8 text-neutral-300 dark:text-neutral-600 transition-colors" />
                  </div>
                  <h2 className="mb-2 text-xl font-bold tracking-tight text-neutral-900 dark:text-white transition-colors">Start your musical journey</h2>
                  <p className="max-w-sm text-sm text-neutral-500 dark:text-neutral-400 transition-colors">
                    Type a song title or artist name in the search bar above to explore the catalog.
                  </p>
                </motion.div>
              )}

              {/* State B: Loading */}
              {debouncedQuery && isLoading && (
                <motion.div
                  key="loading"
                  variants={fadeStateVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="flex flex-col gap-6"
                >
                  <div className="flex items-center justify-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 font-medium transition-colors">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Searching the database...
                  </div>
                  <div className="flex flex-col gap-3">
                    {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
                  </div>
                </motion.div>
              )}

              {/* State C: Results Found */}
              {debouncedQuery && !isLoading && results.length > 0 && (
                <motion.div
                  key="results"
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  layout
                  className="flex flex-col gap-5"
                >
                  <h2 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white transition-colors px-2">
                    Top Results
                  </h2>
                  <motion.div layout className="flex flex-col gap-3">
                    <AnimatePresence>
                      {results.map((song) => (
                        <SongCard
                          key={song.id}
                          song={song}
                          isOpen={openId === song.id}
                          setOpenId={setOpenId}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              )}

              {/* State D: No Results */}
              {debouncedQuery.length > 3 && !isLoading && results.length === 0 && (
                <motion.div
                  key="empty"
                  variants={fadeStateVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="flex h-full flex-col items-center justify-center pt-16 text-center"
                >
                  <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white dark:bg-neutral-900/50 border border-neutral-100 dark:border-neutral-800/50 shadow-sm transition-colors">
                    <SearchX className="h-8 w-8 text-neutral-300 dark:text-neutral-600 transition-colors" />
                  </div>
                  <h2 className="mb-2 text-xl font-bold tracking-tight text-neutral-900 dark:text-white transition-colors">No results found</h2>
                  <p className="max-w-sm text-sm text-neutral-500 dark:text-neutral-400 transition-colors">
                    We couldn&apos;t find any matches for &quot;<span className="text-neutral-900 dark:text-neutral-200 font-semibold">{debouncedQuery}</span>&quot;. Let&apos;s try another one.
                  </p>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

        </div>
      </motion.main>
    </div>
  );
}