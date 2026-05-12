import { Outlet } from "react-router-dom";
import ThemeToggle from "../components/button/ThemeToggle";
import HospitalIcon from "../components/icon/HospitalIcon";
import { motion } from "framer-motion";
import useLocationPermission from "../hooks/useLocationPermission.js";
import LocationPopup from "../components/Location/LocationPopup.jsx";
import { useState} from "react";

function PublicLayout() {
  const { isAllowed, isLoading, requestLocation } = useLocationPermission();

  const [isClosed, setIsClosed] = useState(false);

  const showPopup = 
        !isLoading && isAllowed !== true && !isClosed;

  return (
    <>
      {showPopup && (
        <LocationPopup
          mode="soft"
          onAllow={async () => {
            setIsClosed(true)
            const success = await requestLocation();
            if (!success) setIsClosed(false);
          }}
          onClose={() => setIsClosed(true)}
          isAllowed={isAllowed}
        />
      )}

      <div
        className="min-h-screen bg-slate-50 text-slate-800 transition-colors duration-500
            dark:bg-slate-950 dark:text-slate-100"
      >
        {/* Header */}
        <header
          className="sticky top-0 z-50 w-full border-b border-slate-200/60
                     bg-white/80 backdrop-blur-xl transition-colors
                     dark:border-slate-800/60 dark:bg-slate-900/80"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            
            {/* Logo */}
            <div className="flex items-center justify-center gap-2">
              
              {/* Icon */}
              <div
                className="flex items-center justify-center rounded-lg
                           bg-cyan-400/10 border border-cyan-400/20"
              >
                <HospitalIcon className="w-10 h-9 text-blue-600" />
              </div>

              {/* Title */}
              <motion.h1
                className="text-lg font-semibold tracking-wide
                           bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400
                           bg-clip-text text-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                Smart Q
              </motion.h1>
            </div>

            <ThemeToggle />
          </div>
        </header>

        {/* Main Content */}
        <main>
          <div className="w-full transition-all duration-500 ease-in-out">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer
          className="py-6 text-center text-xs
                     text-slate-400 dark:text-slate-600"
        >
          © {new Date().getFullYear()} Hospital Management System. All rights reserved.
        </footer>
      </div>
    </>
  );
}

export default PublicLayout;