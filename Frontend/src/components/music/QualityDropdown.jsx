import { useState, useEffect, useRef } from "react";
import { MoreVertical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const QualityDropdown = ({
  currentQuality,
  onChange,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const menuRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        btnRef.current &&
        !btnRef.current.contains(e.target)
      ) {
        setShowMenu(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const options = [
    { label: "Data Saver", sub: "12 kbps", value: 12 },
    { label: "Low", sub: "48 kbps", value: 48 },
    { label: "Normal", sub: "96 kbps", value: 96 },
    { label: "High", sub: "128 kbps", value: 128 },
    { label: "Best", sub: "320 kbps", value: 320 }
  ];

  return (
    <div className="relative">
      {/* Button */}
      <button
        ref={btnRef} // <-- Added ref here
        onClick={() => setShowMenu((prev) => !prev)} // <-- Changed to toggle
        className="hover:text-zinc-900 dark:hover:text-white transition-colors"
      >
        <MoreVertical className="w-5 h-5" />
      </button>

      {/* ================= MOBILE UI ================= */}
      <AnimatePresence>
        {showMenu && isMobile && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-[998]"
              onClick={() => setShowMenu(false)}
            />

            {/* Bottom Sheet */}
            <motion.div
              ref={menuRef} // <-- Added ref here (optional since overlay handles mobile clicks, but good practice)
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3 }}
              className="fixed bottom-0 left-0 w-full bg-[#121212] z-[999] rounded-t-3xl"
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-10 h-1 bg-gray-500 rounded-full" />
              </div>

              {/* Title */}
              <div className="text-center text-white text-lg font-semibold pb-4">
                Streaming Quality
              </div>

              {/* Options */}
              <div className="flex flex-col">
                {options.map((q) => (
                  <button
                    key={q.value}
                    onClick={() => {
                      onChange(q.value);
                      setShowMenu(false);
                    }}
                    className={`px-6 py-4 text-left flex justify-between items-center
                      ${
                        currentQuality === q.value
                          ? "text-white font-semibold bg-white/10"
                          : "text-zinc-300"
                      }`}
                  >
                    <div>
                      <p>{q.label}</p>
                      <p className="text-xs text-zinc-400">{q.sub}</p>
                    </div>

                    {currentQuality === q.value && (
                      <span className="text-green-500 text-sm">✓</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="h-6" />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ================= DESKTOP DROPDOWN ================= */}
      {showMenu && !isMobile && (
        <div 
          ref={menuRef} // <-- Added ref here for desktop dropdown
          className="absolute right-0 bottom-full mb-9 w-44 py-2 z-[999] rounded-lg shadow-lg border bg-white dark:bg-zinc-900 border-zinc-200 dark:border-white/10"
        >
          <p className="px-3 py-1 text-xs text-zinc-500 dark:text-zinc-400">
            Quality
          </p>

          {options.map((q) => (
            <button
              key={q.value}
              onClick={() => {
                onChange(q.value);
                setShowMenu(false);
              }}
              className={`w-full text-left px-3 py-2 text-sm transition-colors
                ${
                  currentQuality === q.value
                    ? "font-semibold text-zinc-900 dark:text-white bg-zinc-100 dark:bg-zinc-800"
                    : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default QualityDropdown;