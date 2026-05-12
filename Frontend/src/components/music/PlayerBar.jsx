import { motion } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ListMusic,
  Shuffle,
  Repeat,
  PlusCircle,
  CircleX,
  MonitorSpeaker,
  Maximize2,
  Minimize2,
} from "lucide-react";

import {
  togglePlay,
  nextSong,
  prevSong,
  setVolume,
  setCurrentTime,
  setQuality,
  resetPlayer,
} from "@/features/player/playerSlice.js";

import { showToast } from "@/utils/toastBus.js";

import {
  addToPlaylist,
  removeFromPlaylist,
} from "@/features/playlist/playlistSlice.js";

import { addPlaylistApi } from "@/api/playlist.api.js";

import MobileFullPlayer from "./MobileFullPlayer";
import QualityDropdown from "./QualityDropdown.jsx";
import DesktopFullPlayer from "./DesktopFullPlayer";

import { useAppDispatch, useAppSelector } from "../../app/hooks.js";
import { useState } from "react";
import { formatTime } from "../../utils/formatTime.js";

export default function PlayerBar() {
  const dispatch = useAppDispatch();

  const {
    currentSong,
    isPlaying,
    volume,
    songCache,
    currentTime: progress,
    duration,
    quality: currentQuality,
  } = useAppSelector((state) => state.player);

  const hasSong = Boolean(currentSong);
  const songDetails = songCache[currentSong?.id];
  const [isExpanded, setIsExpanded] = useState(false);

  const progressPercent =
    duration > 0 ? (progress / duration) * 100 : 0;

  const volumePercent = volume * 100;

  const toggleMute = () => {
    dispatch(setVolume(volume === 0 ? 1 : 0));
  };

  const seek = (time) => {
    dispatch(setCurrentTime(time));
  };

  const handleQualityChange = (newQuality) => {
    dispatch(setQuality(newQuality));
  };

  async function handleAddToPlaylist(song, songCacheData) {
    if (!song || !songCacheData) return;

    showToast({
      type: "info",
      message: "Adding to playlist...",
    });

    try {
      dispatch(addToPlaylist(song));

      const res = await addPlaylistApi(songCacheData);

      showToast({
        type: "success",
        message: res?.data?.message || "Added to playlist",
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

  return (
    <>
      {/* ================= MOBILE PLAYER ================= */}
      <div
        className="md:hidden fixed bottom-[8px] left-0 right-0 px-3 z-50"
        onClick={() => setIsExpanded(true)}
      >
        {hasSong && (
          <div
            className="rounded-2xl overflow-hidden shadow-lg
            bg-neutral-200/90 text-black
            dark:bg-neutral-800/90 dark:text-white backdrop-blur-md"
          >
            {/* CONTENT ROW */}
            <div className="flex items-center gap-3 px-3 py-2.5">
              {/* IMAGE */}
              <img
                src={currentSong.thumbnail}
                alt="cover"
                className="w-12 h-12 rounded-md object-cover shrink-0"
              />

              {/* TEXT */}
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold truncate leading-tight">
                  {currentSong.title}
                </p>

                <p className="text-[12px] truncate text-black/60 dark:text-white/60">
                  {songDetails?.artists?.[0]?.name || "Unknown Artist"}
                </p>
              </div>

              {/* RIGHT ICONS */}
              <div className="flex items-center gap-3 ml-2">
                <MonitorSpeaker className="w-[20px] h-[20px] opacity-80" />

                <PlusCircle
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToPlaylist(currentSong, songDetails);
                  }}
                  className="w-[22px] h-[22px] opacity-90"
                />

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    dispatch(togglePlay());
                  }}
                  className="flex items-center justify-center w-[34px] h-[34px]"
                >
                  {isPlaying ? (
                    <Pause className="w-[22px] h-[22px]" />
                  ) : (
                    <Play className="w-[22px] h-[22px] ml-[2px]" />
                  )}
                </button>
              </div>
            </div>

            {/* PROGRESS BAR */}
            <div className="px-3 pb-2">
              <div className="h-[3px] w-full bg-black/20 dark:bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-black dark:bg-white"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= DESKTOP PLAYER ================= */}
      {hasSong && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 26,
          }}
          className="hidden md:flex fixed bottom-0 left-0 right-0 z-50 h-[75px] bg-white dark:bg-[#0b0b0b] text-black dark:text-white border-t border-gray-200 dark:border-white/10"
        >
          <div className="mx-auto flex h-full w-full items-center px-5">
            {/* LEFT */}
            <div className="flex items-center gap-3 basis-[30%] min-w-0">
              <>
                <img
                  src={currentSong.thumbnail}
                  alt="cover"
                  className="h-[54px] w-[54px] object-cover rounded-sm"
                />

                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold leading-tight">
                    {currentSong.title}
                  </p>

                  <p className="truncate text-[12px] text-gray-500 dark:text-white/60 mt-[2px]">
                    {songDetails?.artists?.[0]?.name || "Unknown Artist"}
                  </p>
                </div>

                <button className="ml-1 text-gray-500 hover:text-black dark:text-white/60 dark:hover:text-white">
                  <PlusCircle
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToPlaylist(currentSong, songDetails);
                    }}
                    className="w-[18px] h-[18px]"
                  />
                </button>
              </>
            </div>

            {/* CENTER */}
            <div className="flex flex-col items-center justify-center flex-1 max-w-[620px]">
              <div className="flex items-center gap-5 mb-1.5">
                <Shuffle className="w-[16px] h-[16px] opacity-40 cursor-not-allowed text-gray-500 dark:text-white/60" />

                <button onClick={() => dispatch(prevSong())}>
                  <SkipBack className="w-[20px] h-[20px]" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    dispatch(togglePlay());
                  }}
                  className="flex items-center justify-center w-[38px] h-[38px] rounded-full bg-black text-white dark:bg-white dark:text-black"
                >
                  {isPlaying ? (
                    <Pause className="w-[18px] h-[18px]" />
                  ) : (
                    <Play className="w-[18px] h-[18px] ml-[2px]" />
                  )}
                </button>

                <button onClick={() => dispatch(nextSong())}>
                  <SkipForward className="w-[20px] h-[20px]" />
                </button>

                <Repeat className="w-[16px] h-[16px] opacity-40 cursor-not-allowed text-gray-500 dark:text-white/60" />
              </div>

              <div className="flex items-center gap-2 w-full">
                <span className="text-[11px] text-gray-500 dark:text-white/60 w-9 text-right">
                  {formatTime(progress)}
                </span>

                <div className="relative w-full h-[4px] bg-gray-200 dark:bg-white/20 rounded-full group">
                  <div
                    className="absolute h-[4px] bg-black dark:bg-white rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />

                  <input
                    type="range"
                    min="0"
                    max={duration || 0}
                    value={progress}
                    onChange={(e) => seek(Number(e.target.value))}
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  />
                </div>

                <span className="text-[11px] text-gray-500 dark:text-white/60 w-9">
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            {/* RIGHT */}
            <div className="hidden md:flex items-center gap-4 basis-[30%] justify-end text-gray-500 dark:text-white/60">
              <CircleX 
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch(resetPlayer());
                }}
                className="w-[18px] h-[18px]" 
              />
              <ListMusic className="w-[18px] h-[18px] opacity-40 cursor-not-allowed" />
              <MonitorSpeaker className="w-[18px] h-[18px] opacity-40 cursor-not-allowed" />

              <div className="flex items-center gap-2">
                <button onClick={toggleMute}>
                  {volume === 0 ? (
                    <VolumeX className="w-[18px] h-[18px]" />
                  ) : (
                    <Volume2 className="w-[18px] h-[18px]" />
                  )}
                </button>

                <div className="relative w-[95px] h-[4px] bg-gray-200 dark:bg-white/20 rounded-full group">
                  <div
                    className="absolute h-[4px] bg-black dark:bg-white rounded-full"
                    style={{ width: `${volumePercent}%` }}
                  />

                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) =>
                      dispatch(setVolume(Number(e.target.value)))
                    }
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              <QualityDropdown
                currentQuality={currentQuality}
                onChange={handleQualityChange}
              />

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded((prev) => !prev);
                }}
              >
                {isExpanded ? (
                  <Minimize2 className="w-[18px] h-[18px]" />
                ) : (
                  <Maximize2 className="w-[18px] h-[18px]" />
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* ================= MOBILE FULL PLAYER ================= */}
      <MobileFullPlayer
        isOpen={isExpanded}
        onClose={() => setIsExpanded(false)}
        song={currentSong}
        songCache={songDetails}
        isPlaying={isPlaying}
        progress={progress}
        duration={duration}
        onSeek={(value) => seek(value)}
        onPlay={() => dispatch(togglePlay())}
        onNext={() => dispatch(nextSong())}
        onPrev={() => dispatch(prevSong())}
        currentQuality={currentQuality}
        onQualityChange={handleQualityChange}
        handleAddToPlaylist={handleAddToPlaylist}
      />

      {/* ================= DESKTOP FULL PLAYER ================= */}
      <DesktopFullPlayer
        isOpen={isExpanded}
        song={currentSong}
        songCache={songDetails}
        isPlaying={isPlaying}
        progress={progress}
        duration={duration}
        onSeek={(value) => seek(value)}
        onPlay={() => dispatch(togglePlay())}
        onNext={() => dispatch(nextSong())}
        onPrev={() => dispatch(prevSong())}
        currentQuality={currentQuality}
        onQualityChange={handleQualityChange}
        handleAddToPlaylist={handleAddToPlaylist}
      />

    </>
  );
}