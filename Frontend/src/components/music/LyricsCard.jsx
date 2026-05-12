import React, { useEffect, useRef, useState, useMemo } from "react";

export default function LyricsCard({
  loading,
  lyricsType,
  parsedLyrics,
  formattedLyrics,
  progress,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const activeRef = useRef(null);
  const lyricsContainerRef = useRef(null);
  const scrollTimeoutRef = useRef(null);

  // Sync progress → current time
  useEffect(() => {
    setCurrentTime(progress);
  }, [progress]);

  // Calculate active index (optimized)
  const activeIndex = useMemo(() => {
    if (lyricsType !== "synced") return -1;

    for (let i = parsedLyrics.length - 1; i >= 0; i--) {
      if (currentTime >= parsedLyrics[i].time) {
        return i;
      }
    }
    return 0;
  }, [parsedLyrics, currentTime, lyricsType]);

  // Auto scroll to active lyric
  useEffect(() => {
    if (
      lyricsType === "synced" &&
      !isUserScrolling &&
      activeRef.current &&
      lyricsContainerRef.current
    ) {
      const container = lyricsContainerRef.current;
      const activeEl = activeRef.current;

      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();

      const offset = activeRect.top - containerRect.top;

      const scrollPos =
        container.scrollTop +
        offset -
        container.clientHeight / 2 +
        activeRect.height / 2;

      container.scrollTo({
        top: scrollPos,
        behavior: "smooth",
      });
    }
  }, [activeIndex, isUserScrolling, lyricsType]);

  // Detect manual scroll
  const handleUserInteraction = () => {
    setIsUserScrolling(true);

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      setIsUserScrolling(false);
    }, 2500);
  };

  return (
    // UPDATED: Added light mode background and text color, kept original for dark mode
    <div className="mt-10 bg-gray-100 dark:bg-[#787c81] text-gray-900 dark:text-white rounded-[24px] p-6 flex flex-col shadow-lg transition-colors duration-300">
      <p className="text-[15px] font-bold tracking-wide">
        Lyrics preview
      </p>

      {/* LOADING */}
      {loading ? (
        <div className="mt-5 space-y-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              // UPDATED: Skeleton colors
              className="h-5 bg-gray-300 dark:bg-white/20 rounded"
              style={{ width: `${60 + (i % 3) * 15}%` }}
            />
          ))}
        </div>
      ) : (lyricsType === "synced"
          ? parsedLyrics.length > 0
          : formattedLyrics.length > 0) ? (
        <>
          {/* SCROLL AREA */}
          <div
            ref={lyricsContainerRef}
            onTouchStart={handleUserInteraction}
            onWheel={handleUserInteraction}
            onMouseDown={handleUserInteraction}
            className={`mt-5 overflow-y-auto no-scrollbar px-4 transition-all duration-300 scroll-smooth ${
              isExpanded ? "max-h-[300px]" : "max-h-[220px]"
            }`}
          >
            <div className="flex flex-col gap-2.5">
              {lyricsType === "synced" ? (
                parsedLyrics.map((line, i) => (
                  <p
                    key={i}
                    ref={i === activeIndex ? activeRef : null}
                    // UPDATED: Active vs inactive lyric colors for both modes
                    className={`text-[22px] font-semibold leading-relaxed transition-all duration-300 px-2 ${
                      i === activeIndex
                        ? "text-black dark:text-white scale-105 origin-left"
                        : "text-gray-400 dark:text-white/40"
                    }`}
                  >
                    {line.text}
                  </p>
                ))
              ) : (
                formattedLyrics.map((line, i) => (
                  <p
                    key={i}
                    // UPDATED: Standard text color for unsynced lyrics
                    className="text-[22px] font-semibold leading-relaxed text-gray-800 dark:text-white"
                  >
                    {line}
                  </p>
                ))
              )}
            </div>
          </div>

          {/* BUTTONS */}
          <div className="mt-6 flex items-center">
            <button
              onClick={() => setIsExpanded((prev) => !prev)}
              // UPDATED: Button is dark in light mode, and light in dark mode for contrast
              className="bg-gray-900 text-white dark:bg-white dark:text-black font-bold py-2 px-5 rounded-full text-[14px] transition-all duration-200 hover:scale-105"
            >
              {isExpanded ? "Collapse" : "Expand"}
            </button>

            {isUserScrolling && lyricsType === "synced" && (
              <button
                onClick={() => setIsUserScrolling(false)}
                // UPDATED: Follow button styling adapted for light mode
                className="ml-3 bg-gray-300/80 text-gray-800 hover:bg-gray-400 dark:bg-black/40 dark:text-white text-[12px] px-4 py-2 rounded-full transition-all dark:hover:bg-black/60"
              >
                Follow Lyrics
              </button>
            )}
          </div>
        </>
      ) : (
        // UPDATED: Empty state text color
        <div className="mt-5 text-gray-500 dark:text-white/60 text-[16px]">
          Lyrics not available
        </div>
      )}
    </div>
  );
}