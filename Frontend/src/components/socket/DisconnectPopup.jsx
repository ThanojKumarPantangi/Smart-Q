import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { WifiOff, Loader2 } from "lucide-react";

const DisconnectPopup = ({ isVisible }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Background Overlay (Darkens slightly more in dark mode) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] bg-black/40 dark:bg-black/60 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 25,
              }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-2xl ring-1 ring-black/5 dark:ring-white/10"
              role="alertdialog"
              aria-modal="true"
            >
              {/* Top Accent Line (Pulse effect indicates active reconnecting) */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-red-500 dark:bg-red-600 animate-pulse" />

              <div className="p-6 md:p-8">
                <div className="flex flex-col items-center text-center">
                  
                  {/* Warning Icon */}
                  <motion.div 
                    initial={{ rotate: -10 }}
                    animate={{ rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 10 }}
                    className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400 ring-8 ring-red-50/50 dark:ring-red-500/20"
                  >
                    <WifiOff size={32} strokeWidth={2} />
                  </motion.div>

                  {/* Text Content */}
                  <h2 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                    Connection Lost
                  </h2>
                  <p className="mb-8 text-base text-gray-500 dark:text-gray-400">
                    We can&apos;t seem to reach the server right now. Please don&apos;t close this page while we try to restore your session.
                  </p>

                  {/* Reconnecting Status Indicator */}
                  <div className="flex w-full items-center justify-center gap-3 rounded-xl bg-gray-50 dark:bg-gray-800 px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 ring-1 ring-gray-200 dark:ring-gray-700">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-500 dark:text-blue-400" />
                    <span>Reconnecting automatically...</span>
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

export default DisconnectPopup;