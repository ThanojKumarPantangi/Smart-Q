import React from "react";
import { motion, AnimatePresence } from "framer-motion";
// import { useAppSelector } from "@/app/hooks.js";

export default function TimerOptions({
  isOpen,
  onSelect,
  onClose,
}) {
  // const { sleepTimer } = useAppSelector((state) => state.player);

  const options = [
    { label: "5 minutes", value: 5 },
    { label: "10 minutes", value: 10 },
    { label: "15 minutes", value: 15 },
    { label: "30 minutes", value: 30 },
    { label: "45 minutes", value: 45 },
    { label: "1 hour", value: 60 },
    { label: "End of track", value: "end" },
    { label: "Reset timer", value: "cancel" }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            // Added explicit easing for a smoother fade
            transition={{ duration: 0.3, ease: "easeInOut" }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-[998]"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            // Switched to a no-bounce spring for that smooth, native deceleration
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed bottom-0 left-0 w-full z-[999] bg-[#121212] rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.5)]"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 bg-gray-500 rounded-full" />
            </div>

            {/* Title */}
            <div className="text-center text-white text-lg font-semibold pb-4">
              Sleep timer
            </div>

            {/* Options */}
            <div className="flex flex-col">
              {options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    onSelect(opt.value);
                    onClose();
                  }}
                  className="text-left px-6 py-4 text-white text-[16px] hover:bg-white/10 active:bg-white/20 transition"
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Bottom spacing (safe area for mobile) */}
            <div className="h-6" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}