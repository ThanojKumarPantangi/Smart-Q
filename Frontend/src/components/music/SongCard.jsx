import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  Play, 
  Music, 
  Clock, 
  Disc3, 
  Calendar, 
  Headphones, 
  FileText, 
  Heart, 
  Share2, 
  MoreHorizontal 
} from "lucide-react";

import { useNavigate,useParams } from "react-router-dom";
import PlayButton from "./PlayButton.jsx"
import he from "he";
import { getSongDetails } from "@/api/audio.api.js";
import { formatTime, formatPlays } from "@/utils/formatTime.js";
import {getImageBySize} from "@/utils/getImageBySize.js"
import {useAppDispatch,useAppSelector } from "@/app/hooks.js";
import { fetchSongLyrics } from "@/api/lyric.api.js";
import { setCurrentSong,setSongCache } from '@/features/player/playerSlice.js';
import { showToast } from '@/utils/toastBus.js';

export default function SongDetailsPage() {
  
  const [songDetails, setSongDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lyricsType, setLyricsType] = useState("plain");
  const [displayLyrics, setDisplayLyrics] = useState([]);
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { songId, premtoken } = useParams();
  const {currentSong,isPlaying} = useAppSelector((state) => state.player);

  const isCurrent = currentSong?.id === songId;

  const FALLBACK_IMAGE =
  "https://ui-avatars.com/api/?name=Artist&size=500&background=111827&color=ffffff";

  async function fetchSongDetails() {
    try {
      setLoading(true);

      if (!songId) return;

      const response = await getSongDetails(songId, premtoken);

      const data =  response?.data?.data;

      setSongDetails(data);

    } catch (error) {
      console.error("Error fetching song details:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSongDetails();
  }, []);

  function extractToken(url) {
    const parts = url.split("/").filter(Boolean);
    return parts[parts.length - 1];
  }

  function handleArtist(url) {
    const token = extractToken(url);
    navigate(`/patient/music/artist/${token}`);
  }

  const song = {
    id: songDetails?.songId, 
    title: songDetails?.title|| "",
    subtitle: songDetails?.subtitle,
    type: songDetails?.type,
    language: songDetails?.language,
    year: songDetails?.year,
    header_desc: songDetails?.header_desc,
    thumbnail: getImageBySize(songDetails?.image,"500x500"),
    perma_url: songDetails?.perma_url,
    play_count: songDetails?.play_count,
    explicit_content: songDetails?.explicit_content,
    album: songDetails?.album|| "",
    album_url: songDetails?.album_url,
    label: songDetails?.label,
    duration: songDetails?.duration,
    encryptedUrl: songDetails?.encrypted_media_url,
    release_date: songDetails?.release_date,
    has_lyrics: songDetails?.has_lyrics,
    lyrics_snippet: songDetails?.lyrics_snippet,
    artists: songDetails?.primary_artists?.map((a) => ({
      name: a.name,
      role: a.role,
      image: getImageBySize(a.image, "500x500") || FALLBACK_IMAGE,
      perma_url: a.perma_url,
      id: a.id
    })) || []
  };

  useEffect(() => {
    async function loadLyrics() {
      try {
        if (loadingLyrics) return;

        setLoadingLyrics(true);
        setDisplayLyrics([]);

        const res = await fetchSongLyrics(song);

        if (!res?.lyrics) {
          setDisplayLyrics([]);
          return;
        }

        setLyricsType(res.type || "plain");

        // BOTH synced + plain should finally become normal text lines only
        let finalLyrics = [];

        /* ---------- SYNCED LYRICS ---------- */
        if (res.type === "synced") {
          if (Array.isArray(res.lyrics)) {
            // New API format
            finalLyrics = res.lyrics
              .map((line) => line.text?.trim())
              .filter((line) => line && line !== "");
          } else {
            // Old LRC string format → remove timestamps
            finalLyrics = res.lyrics
              .split("\n")
              .map((line) => {
                const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
                return match ? match[3].trim() : line.trim();
              })
              .filter((line) => line && line !== "");
          }
        }

        /* ---------- NORMAL LYRICS ---------- */
        else {
          if (Array.isArray(res.lyrics)) {
            finalLyrics = res.lyrics
              .map((line) => line.text?.trim() || "")
              .filter((line) => line !== "");
          } else {
            finalLyrics = res.lyrics
              .replace(/<br\s*\/?>/gi, "\n")
              .split("\n")
              .map((line) => line.trim())
              .filter(
                (line) =>
                  line !== "" &&
                  !line.includes("{") &&
                  !line.toLowerCase().includes("charanam")
              );
          }
        }

        setDisplayLyrics(finalLyrics);
      } catch (error) {
        console.error("Error loading lyrics:", error);
        setDisplayLyrics([]);
      } finally {
        setLoadingLyrics(false);
      }
    }

    if (song?.id) {
      loadLyrics();
    }
  }, [song?.id]);

  async function handlePlay() {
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

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <div className="relative min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 overflow-hidden md:pb-12">
      
      {/* Dynamic Background Blur (Premium feel) */}
      <div className="absolute top-0 w-full h-[50vh] overflow-hidden -z-10 select-none">
        <div className="absolute inset-0 bg-neutral-50/60 dark:bg-neutral-950/80 z-10 backdrop-blur-[80px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-neutral-50 dark:to-neutral-950 z-20" />
        <img 
          src={song.thumbnail} 
          alt="background blur" 
          className="w-full h-full object-cover scale-110 opacity-60 dark:opacity-40"
        />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20">
        
        {/* HERO SECTION */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col md:flex-row items-center md:items-end gap-8 mb-12"
        >
          {/* Album Art */}
          <motion.div 
            whileHover={{ scale: 1.02 }}
            className="w-64 h-64 md:w-72 md:h-72 shrink-0 rounded-2xl overflow-hidden shadow-2xl ring-1 ring-black/5 dark:ring-white/10"
          >
            <img src={song.thumbnail} alt={he.decode(song.title)} className="w-full h-full object-cover" />
          </motion.div>

          {/* Core Info */}
          <div className="flex-1 text-center md:text-left flex flex-col items-center md:items-start">
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-black/5 dark:bg-white/10 rounded-full mb-4">
              {song.type} • {song.language}
            </span>
            
            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-2">
              {he.decode(song.title)}
            </h1>
            
            <p className="text-lg md:text-xl text-neutral-600 dark:text-neutral-300 font-medium mb-6">
              {he.decode(song.title)}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-neutral-500 dark:text-neutral-400 font-medium">
              <span className="flex items-center gap-1.5"><Disc3 size={16} /> {song.album}</span>
              <span className="flex items-center gap-1.5"><Clock size={16} /> {formatTime(song.duration)}</span>
              <span className="flex items-center gap-1.5"><Calendar size={16} /> {new Date(song.release_date).getFullYear()}</span>
              {song.explicit_content === "1" && (
                <span className="px-1.5 py-0.5 border border-neutral-400 dark:border-neutral-600 rounded text-xs font-bold">E</span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-4 mt-8">
              <PlayButton handlePlay={handlePlay} isCurrent={isCurrent} isPlaying={isPlaying} />
              
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-3.5 rounded-full bg-white dark:bg-neutral-900 shadow-md border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:text-rose-500 dark:hover:text-rose-400 transition-colors">
                <Heart size={20} />
              </motion.button>
              
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="p-3.5 rounded-full bg-white dark:bg-neutral-900 shadow-md border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 transition-colors">
                <Share2 size={20} />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* DETAILS GRID */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          
          {/* Main Content Column (Artists & Lyrics) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Artists Section */}
            <motion.div variants={itemVariants} className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Music className="text-emerald-500" size={20} /> Performing Artists
              </h2>
              <div className="flex flex-col gap-4">
                {song?.artists.map((artist, i) => (
                  <motion.a
                    onClick={e=>{
                      e.preventDefault()
                      handleArtist(artist.perma_url)
                    }}
                    rel="noreferrer"
                    key={i} 
                    whileHover={{ x: 4 }}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer"
                  >
                    <img 
                      src={artist.image} 
                      alt={artist.name} 
                      className="w-14 h-14 rounded-full object-cover shadow-sm ring-2 ring-neutral-100 dark:ring-neutral-800"
                    />
                    <div>
                      <p className="font-semibold text-lg">{artist.name}</p>
                      <p className="text-sm text-neutral-500 capitalize">{artist.role.replace('_', ' ')}</p>
                    </div>
                  </motion.a>
                ))}
              </div>
            </motion.div>

            {/* Lyrics Section */}
            <motion.div
              variants={itemVariants}
              className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm"
            >
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <FileText className="text-emerald-500" size={20} />
                Lyrics
              </h2>

              {/* Fixed Height + Scrollable Container */}
              <div
                className="
                  h-[350px] 
                  sm:h-[400px] 
                  lg:h-[450px]
                  overflow-y-auto
                  pr-2
                  no-scrollbar
                "
              >
                {loadingLyrics ? (
                  /* Loading State */
                  <div className="flex flex-col items-center justify-center h-full">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        repeat: Infinity,
                        duration: 1,
                        ease: "linear",
                      }}
                      className="h-8 w-8 rounded-full border-2 border-emerald-500 border-t-transparent"
                    />
                    <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
                      Loading lyrics...
                    </p>
                  </div>
                ) : displayLyrics.length > 0 ? (
                  /* Lyrics Display */
                  <div className="space-y-3">
                    {displayLyrics.map((line, index) => (
                      <p
                        key={index}
                        className="text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                ) : (
                  /* Empty State */
                  <div className="flex flex-col items-center justify-center h-full text-neutral-400 dark:text-neutral-500">
                    <Music size={48} className="mb-3 opacity-20" />
                    <p className="font-medium">
                      Lyrics not available for this track
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Sidebar Column (Stats & Metadata) */}
          <div className="space-y-6">
            
            {/* Stats Card */}
            <motion.div variants={itemVariants} className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
              <h2 className="font-semibold mb-1 text-emerald-800 dark:text-emerald-400 flex items-center gap-2">
                <Headphones size={18} /> Total Plays
              </h2>
              <p className="text-3xl font-black text-emerald-600 dark:text-emerald-500">
                {formatPlays(song.play_count)}
              </p>
            </motion.div>

            {/* Metadata Card */}
            <motion.div variants={itemVariants} className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-sm">
              <h2 className="text-lg font-bold mb-4">Track Information</h2>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-neutral-500 dark:text-neutral-400 mb-0.5">Album</p>
                  <p className="font-medium">{he.decode(song.album)}</p>
                </div>
                <div>
                  <p className="text-neutral-500 dark:text-neutral-400 mb-0.5">Record Label</p>
                  <p className="font-medium">{song.label}</p>
                </div>
                <div>
                  <p className="text-neutral-500 dark:text-neutral-400 mb-0.5">Release Date</p>
                  <p className="font-medium">
                    {new Date(song.release_date).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500 dark:text-neutral-400 mb-0.5">Language</p>
                  <p className="font-medium capitalize">{song.language}</p>
                </div>
              </div>
            </motion.div>
          </div>

        </motion.div>
      </div>
      <div className="h-32 md:h-20" />
    </div>
  );
}