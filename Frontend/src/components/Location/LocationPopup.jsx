import { motion, AnimatePresence } from "framer-motion";
import { MapPin, X, AlertTriangle } from "lucide-react";

export default function LocationPopup({ 
  mode = "soft", 
  onAllow, 
  onClose, 
  isAllowed 
}) {
  const isStrict = mode === "strict";
  const isBlocked = isAllowed === false;

  return (
    <AnimatePresence>
      <motion.div
        className={`fixed inset-0 z-[9999] flex items-center justify-center
        ${isStrict ? "bg-black/60 backdrop-blur-sm" : "pointer-events-none"}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative pointer-events-auto w-[90%] max-w-sm rounded-2xl
                     bg-white dark:bg-slate-900 shadow-2xl
                     border border-slate-200 dark:border-slate-800
                     p-6 text-center"
          initial={{ scale: 0.8, y: 40, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.8, y: 40, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          {/* Close only in soft mode */}
          {!isStrict && (
            <button
              onClick={onClose}
              className="absolute top-3 right-3 p-1 rounded-full
                         hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5 text-slate-500" />
            </button>
          )}

          {/* Icon */}
          <div className="flex justify-center mb-4">
            <div
              className={`p-3 rounded-full ${
                isBlocked
                  ? "bg-red-100 dark:bg-red-900/30"
                  : "bg-cyan-100 dark:bg-cyan-900/30"
              }`}
            >
              {isBlocked ? (
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              ) : (
                <MapPin className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />
              )}
            </div>
          </div>

          {/* Title */}
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            {isBlocked ? "Location Blocked" : "Enable Location"}
          </h2>

          {/* Description */}
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {isBlocked
              ? "You have blocked location access. Please enable it in your browser settings to continue."
              : "We need your location for nearby doctor access and queue accuracy."}
          </p>

          {/* Button */}
          <button
            onClick={onAllow}
            className={`mt-5 w-full rounded-lg text-white py-2.5 font-medium shadow-md
                       active:scale-95 transition-all duration-200
                       ${
                         isBlocked
                           ? "bg-gradient-to-r from-red-500 to-pink-500 hover:opacity-90"
                           : "bg-gradient-to-r from-cyan-500 to-blue-500 hover:opacity-90"
                       }`}
          >
            {isBlocked ? "Try Again" : "Allow Location"}
          </button>

          {/* Extra instruction when blocked */}
          {isBlocked && (
            <p className="mt-3 text-xs text-red-500">
              Go to browser settings → Site Settings → Location → Allow
            </p>
          )}

          {/* 🔹 Soft mode note */}
          {!isStrict && !isBlocked && (
            <p className="mt-3 text-xs text-slate-400">
              You can continue without enabling location
            </p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}