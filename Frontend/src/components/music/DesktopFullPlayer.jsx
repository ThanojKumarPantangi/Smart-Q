import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

import LyricsCard from "./LyricsCard";
import { fetchSongLyrics } from "@/api/lyric.api.js";

export default function DesktopFullPlayer({
  isOpen,
  song,
  songCache,
  progress,
}) {
  const [formattedLyrics, setFormattedLyrics] = useState([]);
  const [parsedLyrics, setParsedLyrics] = useState([]);
  const [lyricsType, setLyricsType] = useState("plain");
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Lyrics Load
  useEffect(() => {
    async function loadLyrics() {
      try {
        setLoadingLyrics(true);
        const res = await fetchSongLyrics(songCache);

        if (!res?.lyrics) return;

        setLyricsType(res.type);

        if (res.type === "synced") {
          const parsed = res.lyrics
            .split("\n")
            .map((line) => {
              const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
              if (!match) return null;
              return {
                time: parseInt(match[1]) * 60 + parseFloat(match[2]),
                text: match[3].trim(),
              };
            })
            .filter(Boolean);

          setParsedLyrics(parsed);
        } else {
          const formatted = res.lyrics
            .replace(/<br\s*\/?>/gi, "\n")
            .split("\n")
            .filter(Boolean);

          setFormattedLyrics(formatted);
        }
      } finally {
        setLoadingLyrics(false);
      }
    }

    if (song?.id) loadLyrics();
  }, [song?.id]);

  // Scroll Detection (Attached to the scrolling div, not the window)
  const handleScroll = (e) => {
    setIsScrolled(e.target.scrollTop > 60);
  };

  if (!song) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", bounce: 0, duration: 0.6 }}
          onScroll={handleScroll}
          // UPDATED: Added light mode background/text and shifted original to dark:
          className="fixed top-0 left-0 right-0 bottom-[75px] z-[40] hidden md:block bg-gradient-to-b from-gray-50 to-gray-200 dark:from-[#222222] dark:to-[#0a0a0a] text-gray-900 dark:text-white overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-black/20 dark:[&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full"
        >
          {/*HEADER (Sticky / Floating) - SEPARATED FROM HERO */}
          <div
            className={`sticky top-0 z-50 transition-all duration-300 px-8 py-6 flex items-center justify-between ${
              isScrolled
                ? "bg-white/90 dark:bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-black/10 dark:border-white/10 shadow-lg py-4"
                : "bg-transparent"
            }`}
          >
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: isScrolled ? 1 : 0 }}
              // UPDATED: Dynamic text color
              className="text-sm font-bold tracking-widest uppercase text-gray-900 dark:text-white"
            >
              {song.title}
            </motion.span>
            <div className="w-12" /> {/* Spacer to perfectly center the title */}
          </div>

          {/* 🎵 CENTER HERO - MOVED OUT OF STICKY NAV */}
          <div className="flex flex-col items-center justify-center pt-2 pb-16 px-8">
            <motion.img
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
              src={song.thumbnail}
              // UPDATED: Adjusted shadow intensity for light vs dark mode
              className="w-[280px] h-[280px] lg:w-[360px] lg:h-[360px] rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] dark:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] object-cover"
            />

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              // UPDATED: Dynamic text color
              className="mt-10 text-4xl lg:text-6xl font-extrabold text-center tracking-tight text-gray-900 dark:text-white"
            >
              {song.title}
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              // UPDATED: Dynamic text opacity/color
              className="mt-4 text-xl lg:text-2xl text-gray-600 dark:text-white/60 text-center font-medium"
            >
              {songCache?.artists?.map((a) => a.name).join(", ")}
            </motion.p>
          </div>

          {/* MAIN CONTENT (Grid Layout) */}
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 px-8 lg:px-16 pb-24">
            
            {/* LEFT: ARTIST INFO */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="space-y-6"
            >
              {/* UPDATED: Dynamic text color */}
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90">Artists</h2>

              <div className="flex flex-col gap-4">
                {songCache?.artists?.map((artist, i) => (
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    key={i}
                    // UPDATED: Light/dark mode backgrounds and borders for cards
                    className="bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors p-5 rounded-2xl flex items-center gap-5 cursor-pointer backdrop-blur-sm border border-black/5 dark:border-white/5"
                  >
                    <img
                      src={artist.image}
                      className="w-20 h-20 rounded-full object-cover shadow-md"
                    />
                    <div>
                      {/* UPDATED: Dynamic text color */}
                      <p className="text-xl font-bold text-gray-900 dark:text-white/90">
                        {artist.name}
                      </p>
                      {/* UPDATED: Dynamic text color */}
                      <p className="text-sm font-medium text-gray-500 dark:text-white/50 mt-1">
                        Popular Artist
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* RIGHT: LYRICS */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex flex-col"
            >
              <div>
                <LyricsCard
                  loading={loadingLyrics}
                  lyricsType={lyricsType}
                  parsedLyrics={parsedLyrics}
                  formattedLyrics={formattedLyrics}
                  progress={progress}
                />
              </div>
            </motion.div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}