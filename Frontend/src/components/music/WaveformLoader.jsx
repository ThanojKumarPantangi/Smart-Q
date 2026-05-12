import { motion } from "framer-motion";

export default function WaveformLoader({
  bars = 4,
  className = "",
}) {
  const waveformTimings = [0.6, 0.8, 0.5, 0.9];

  return (
    <div
      className={`flex items-end gap-[3px] h-4 ${className}`}
    >
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-white origin-bottom"
          style={{ height: "100%" }}
          animate={{ scaleY: [0.3, 1.2, 0.3] }}
          transition={{
            duration:
              waveformTimings[i % waveformTimings.length],
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.2,
          }}
        />
      ))}
    </div>
  );
}