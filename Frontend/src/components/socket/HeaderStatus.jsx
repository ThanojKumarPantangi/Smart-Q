import { Wifi, WifiOff } from "lucide-react";
import { motion } from "framer-motion";
import { useSocket } from "@/hooks/useSocket";

const HeaderStatus = () => {
  const { isConnected } = useSocket();

  return (
    <button
      className="relative p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      aria-label={isConnected ? "Connected" : "Disconnected"}
      title={isConnected ? "Connected" : "Disconnected"}
    >
      {/* Pulse Ring */}
      <motion.span
        animate={{
          scale: [1, 1.4, 1],
          opacity: [0.6, 0.2, 0.6],
        }}
        transition={{
          duration: 1.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className={`absolute inset-1 rounded-full ${
          isConnected
            ? "bg-emerald-200 dark:bg-emerald-900/40"
            : "bg-rose-200 dark:bg-rose-900/40"
        }`}
      />

      {/* Icon */}
      <div className="relative z-10">
        {isConnected ? (
          <Wifi className="w-5 h-5 text-emerald-500" />
        ) : (
          <WifiOff className="w-5 h-5 text-rose-500" />
        )}
      </div>
    </button>
  );
};

export default HeaderStatus;