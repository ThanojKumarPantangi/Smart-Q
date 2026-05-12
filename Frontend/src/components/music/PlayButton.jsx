import { motion } from "framer-motion";
import { Play } from "lucide-react";
import WaveformLoader from "./WaveformLoader";

export default function PlayButton({
  isCurrent,
  isPlaying,
  handlePlay,
}) {
  return (
    <motion.button
      onClick={handlePlay}
      layout
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-3.5 rounded-full font-bold shadow-lg shadow-emerald-500/30 transition-colors overflow-hidden"
    >
      {isCurrent && isPlaying ? (
        <WaveformLoader />
      ) : (
        <Play fill="currentColor" size={20} />
      )}

      <motion.span
        layout
        className="w-12 text-left"
      >
        {isCurrent && isPlaying ? "Playing" : "Play"}
      </motion.span>
    </motion.button>
  );
}