import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Timer,
  MonitorSpeaker,
  Share2,
  PlusCircle,
  MoreVertical,
} from "lucide-react";
import TimerOptions from "./TimerOptions";
import QualityDropdown from "./QualityDropdown.jsx";
import LyricsCard from "./LyricsCard";

import { formatTime } from "../../utils/formatTime.js";
import { fetchSongLyrics } from "../../api/lyric.api.js";
import { setSleepTimer, clearSleepTimer } from "../../features/player/playerSlice.js";
import { useAppDispatch,useAppSelector } from "../../app/hooks.js"

export default function MobileFullPlayer({
  isOpen,
  onClose,
  song,
  songCache,
  isPlaying,
  progress,
  duration,
  onSeek,
  onPlay,
  onNext,
  onPrev,
  currentQuality,
  onQualityChange,
  handleAddToPlaylist,
}) {

  const percent = duration ? (progress / duration) * 100 : 0;

  const [formattedLyrics, setFormattedLyrics] = useState([]);
  const [lyricsType, setLyricsType] = useState("plain");
  const [parsedLyrics, setParsedLyrics] = useState([]);
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [showTimerOptions, setShowTimerOptions] = useState(false);
  const progressBarRef = useRef(null);

  const dispatch = useAppDispatch();

  const { sleepTimer } = useAppSelector((state) => state.player);
  
  useEffect(() => {
    async function loadLyrics() {
      try {
        if (loadingLyrics) return;
        setLoadingLyrics(true);

        const res = await fetchSongLyrics(songCache);

        if (!res?.lyrics) {
          setFormattedLyrics([]);
          setParsedLyrics([]);
          return;
        }

        setLyricsType(res.type);

        // SYNCED LYRICS
        if (res.type === "synced") {
          if (Array.isArray(res.lyrics)) {
            // already processed (new API)
            setParsedLyrics(res.lyrics);
          } else {
            // old string format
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
              .filter((line) => line && line.text !== "");

            setParsedLyrics(parsed);
          }
        }

        // PLAIN LYRICS
        else {
          if (Array.isArray(res.lyrics)) {
            // already processed
            setFormattedLyrics(res.lyrics.map(l => l.text || ""));
          } else {
            const formatted = res.lyrics
              .replace(/<br\s*\/?>/gi, "\n")
              .split("\n")
              .map((line) => line.trim())
              .filter(
                (line) =>
                  line !== "" &&
                  !line.includes("{") &&
                  !line.toLowerCase().includes("charanam")
              );

            setFormattedLyrics(formatted);
          }
        }
      } catch (error) {
        console.error("Error loading lyrics:", error);
        setFormattedLyrics([]);
        setParsedLyrics([]);
      } finally {
        setLoadingLyrics(false);
      }
    }

    if (song?.id) {
      loadLyrics();
    }
  }, [song?.id]);

  if (!song) return null;

  const handleDrag = (e) => {
    const rect = progressBarRef.current?.getBoundingClientRect();
    if (!rect) return;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;

    let percent = (clientX - rect.left) / rect.width;
    percent = Math.max(0, Math.min(1, percent));

    onSeek(percent * duration);
  };

  const handleTimerSelect = (value) => {
    setShowTimerOptions(false);

    if (value === "cancel") {
      dispatch(clearSleepTimer());
      return;
    }

    if (value === "end") {
      const remaining = duration - progress;

      if (remaining > 0) {
        dispatch(setSleepTimer(remaining * 1000));
      }
      return;
    }

    // minutes
    dispatch(setSleepTimer(value * 60 * 1000));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="mobile-player-modal"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[100] md:hidden text-white overflow-y-auto bg-gradient-to-b from-[#4e5156] via-[#1a1b1e] to-[#121212]"
        >
          <div className="relative z-10 px-6 pt-4 pb-10 min-h-screen flex flex-col">
            {/* HEADER */}
            <div className="flex items-center justify-between mb-6">
              <ChevronDown
                className="w-7 h-7 opacity-90 cursor-pointer"
                onClick={onClose}
              />
              <div className="flex flex-col items-center">
                <p className="text-[10px] tracking-widest opacity-80 font-medium">
                  PLAYING FROM ALBUM
                </p>
                <p className="text-[13px] font-bold mt-0.5 truncate max-w-[200px]">
                  {songCache.album || "Unknown Album"}
                </p>
              </div>
              <QualityDropdown
                currentQuality={currentQuality}
                onChange={onQualityChange}
                position="top"
              />
            </div>

            {/* ALBUM IMAGE */}
            <div className="mt-2 flex justify-center w-full">
              <img
                src={song.thumbnail}
                alt="Album Cover"
                className="w-full aspect-square object-cover shadow-2xl"
              />
            </div>

            {/* TITLE + ACTION */}
            <div className="mt-8 flex items-center justify-between">
              <div className="pr-4">
                <p className="text-[22px] font-bold tracking-wide">
                  {song.title}
                </p>
                <p className="text-[16px] text-white/70 mt-1">
                  {songCache.artists?.map((a) => a.name).join(", ") ||
                    "Unknown Artist"}
                </p>
              </div>

              <PlusCircle 
                  onClick={(e) => {
                    e.stopPropagation(); 
                    handleAddToPlaylist(song, songCache);
                  }
                }className="w-8 h-8 opacity-90 flex-shrink-0" />
            </div>

            {/* PROGRESS */}
            <div className="mt-8">
              <div
                ref={progressBarRef}
                className="relative h-[4px] bg-white/30 rounded-full cursor-pointer"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const percent = (e.clientX - rect.left) / rect.width;
                  onSeek(percent * duration);
                }}
              >
                {/* progress fill */}
                <div
                  className="absolute h-[4px] bg-white rounded-full"
                  style={{ width: `${percent}%` }}
                />

                {/* draggable thumb */}
                <div
                  className="absolute w-3 h-3 bg-white rounded-full top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ left: `calc(${percent}% - 6px)` }}
                  onMouseDown={(e) => {
                    e.preventDefault();

                    const move = (ev) => handleDrag(ev);
                    const up = () => {
                      window.removeEventListener("mousemove", move);
                      window.removeEventListener("mouseup", up);
                    };

                    window.addEventListener("mousemove", move);
                    window.addEventListener("mouseup", up);
                  }}
                  onTouchStart={() => {
                    const move = (ev) => handleDrag(ev);
                    const up = () => {
                      window.removeEventListener("touchmove", move);
                      window.removeEventListener("touchend", up);
                    };

                    window.addEventListener("touchmove", move);
                    window.addEventListener("touchend", up);
                  }}
                />
              </div>

              <div className="flex justify-between text-[12px] mt-2 text-white/70 font-medium">
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* CONTROLS */}
            <div className="mt-6 flex items-center justify-between">
              <Shuffle className="w-6 h-6 text-[#1ed760]" />

              <SkipBack
                className="w-9 h-9 cursor-pointer"
                fill="currentColor"
                onClick={onPrev}
              />

              <button
                onClick={onPlay}
                className="w-[68px] h-[68px] rounded-full bg-white text-black flex items-center justify-center shadow-lg transition-transform active:scale-95"
              >
                {isPlaying ? (
                  <Pause className="w-8 h-8" fill="currentColor" />
                ) : (
                  <Play className="w-8 h-8 ml-1" fill="currentColor" />
                )}
              </button>

              <SkipForward
                className="w-9 h-9 cursor-pointer"
                fill="currentColor"
                onClick={onNext}
              />

              <div 
                onClick={() => setShowTimerOptions(prev => !prev)}
                className="flex items-center gap-2 cursor-pointer opacity-80 hover:opacity-100"
              >
                <Timer className="w-5 h-5" />
                <span className="text-[13px]">
                  {sleepTimer?.isActive
                    ? sleepTimer.remaining >= 60000
                      ? `${Math.floor(sleepTimer.remaining / 60000)}m`
                      : `${Math.ceil(sleepTimer.remaining / 1000)}s`
                    : "Off"}
                </span>
              </div>  

              <TimerOptions
                isOpen={showTimerOptions}
                onSelect={handleTimerSelect}
                onClose={() => setShowTimerOptions(false)}
              />
              
            </div>

            {/* EXTRA ICON ROW */}
            <div className="mt-8 flex items-center justify-between opacity-80">
              <MonitorSpeaker className="w-5 h-5" />
              <div className="flex items-center space-x-6">
                <Share2 className="w-5 h-5" />
              </div>
            </div>

            {/* LYRICS PREVIEW CARD */}
            <LyricsCard
              loading={loadingLyrics}
              lyricsType={lyricsType}
              parsedLyrics={parsedLyrics}
              formattedLyrics={formattedLyrics}
              progress={progress}
            />

            {/* ABOUT THE ARTIST CARD */}
            <div className="mt-6 bg-[#282828] rounded-[24px] overflow-hidden shadow-lg">
              {/* Image Section */}
              <div className="relative h-[260px] w-full">
                {/* Fallback image if artist image is missing */}
                <img
                  src={
                    songCache?.artists[0]?.image ||
                    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80"
                  }
                  alt="Artist"
                  className="w-full h-full object-cover grayscale"
                />
                {/* Dark gradient overlay on top for text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent h-24" />

                <div className="absolute top-5 left-5">
                  <p className="text-[16px] font-bold text-white tracking-wide">
                    About the artist
                  </p>
                </div>
              </div>

              {/* Info Section */}
              <div className="p-5 flex flex-col pb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[20px] font-bold text-white">
                      {songCache?.artists[0]?.name || "Unknown Artist"}
                    </p>
                    <p className="text-[14px] text-white/60 mt-1">
                      {songCache?.play_count} monthly listeners
                    </p>
                  </div>
                  <button className="border border-white/70 text-white font-bold py-1.5 px-5 rounded-full text-[13px] tracking-wide active:scale-95 transition-transform">
                    Follow
                  </button>
                </div>
                <p className="text-[14px] text-white/60 mt-4">
                  Music producer
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}