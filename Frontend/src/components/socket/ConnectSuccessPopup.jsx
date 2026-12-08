import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Wifi, X } from "lucide-react";

const ConnectSuccessPopup = ({ isVisible, onClose, autoCloseDuration = 4000 }) => {
  // Automatically close the popup after the specified duration
  useEffect(() => {
    if (!isVisible) return;

    const timer = setTimeout(() => {
        onClose?.();
    }, autoCloseDuration);

    return () => clearTimeout(timer);
    }, [isVisible, autoCloseDuration, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Background Overlay (Darkens slightly more in dark mode) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] bg-black/20 dark:bg-black/50 backdrop-blur-sm"
            aria-hidden="true"
            onClick={onClose}
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
              }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-2xl ring-1 ring-black/5 dark:ring-white/10"
              role="status"
              aria-live="polite"
            >
              {/* Top Accent Line */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500 dark:bg-emerald-400" />

              {/* Manual Close Button */}
              {/* <button 
                onClick={onClose}
                className="absolute top-4 right-4 rounded-full p-1 text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                aria-label="Close notification"
              >
                <X size={18} />
              </button> */}

              <div className="p-6 md:p-8">
                <div className="flex flex-col items-center text-center">
                  
                  {/* Success Icon Group */}
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 300, damping: 15 }}
                    className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-8 ring-emerald-50/50 dark:ring-emerald-500/20"
                  >
                    <Wifi size={28} strokeWidth={1.5} className="opacity-60" />
                    <CheckCircle 
                      size={24} 
                      className="absolute -bottom-1 -right-1 text-emerald-500 dark:text-emerald-400 bg-white dark:bg-gray-900 rounded-full p-0.5 shadow dark:shadow-none" 
                    />
                  </motion.div>

                  {/* Text Content */}
                  <h2 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                    Connection Restored!
                  </h2>
                  <p className="mb-6 text-base text-gray-500 dark:text-gray-400">
                    You are back online. Your session has been successfully re-established and synchronizing data.
                  </p>

                  {/* Animated Progress Bar */}
                  <div className="relative h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <motion.div
                      initial={{ width: "100%" }}
                      animate={{ width: "0%" }}
                      transition={{ duration: autoCloseDuration / 1000, ease: "linear" }}
                      className="absolute inset-y-0 left-0 bg-emerald-400 dark:bg-emerald-500"
                    />
                  </div>

                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ConnectSuccessPopup;