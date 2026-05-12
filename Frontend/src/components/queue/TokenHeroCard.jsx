import { motion, AnimatePresence } from "framer-motion";
import {
  Video,
  Building,
  Bell,
  Timer,
  RefreshCcw,
  UserCheck,
  QrCode,
  Ticket,
  ChevronRight,
} from "lucide-react";

export default function TokenHeroCard({
  token,
  isCalled,
  isNear,
  setShowCreateTokenModal,
  onConsulationClick,
}) {
  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`relative overflow-hidden 
      rounded-[2rem] sm:rounded-[2.2rem] md:rounded-[2.3rem] lg:rounded-[2.5rem]
      
      p-5 sm:p-5 md:p-6 lg:p-10
      
      shadow-2xl 
      min-h-[320px] sm:min-h-[340px] md:min-h-[360px] lg:min-h-[420px]
      
      flex items-center ${
        !token
          ? "bg-white dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-800"
          : isCalled
          ? "bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 ring-4 sm:ring-4 md:ring-5 lg:ring-8 ring-emerald-500/20"
          : isNear
          ? "bg-gradient-to-br from-orange-400 via-rose-500 to-red-600 ring-4 sm:ring-4 md:ring-5 lg:ring-8 ring-orange-500/20"
          : "bg-gradient-to-br from-slate-800 via-slate-900 to-black"
      }`}
    >
      <AnimatePresence mode="wait">
        {token ? (
          <motion.div
            key="active"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 w-full 
            flex flex-col lg:flex-row 
            lg:items-center justify-between 
            gap-6 md:gap-6 lg:gap-10"
          >
            {/* ================= LEFT BLOCK ================= */}
            <div className="space-y-4 sm:space-y-5 flex-1 min-w-0">
              {/* STATUS BADGE */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur text-white text-[10px] font-bold uppercase tracking-widest border border-white/30">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-white opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                </span>
                {token.status}
              </div>

              {/* CONSULTATION TYPE */}
              <div className="flex items-center gap-2 text-white/90 text-xs sm:text-sm font-bold uppercase tracking-wider">
                {token?.consultationType === "REMOTE" ? (
                  <Video size={16} />
                ) : (
                  <Building size={16} />
                )}

                <span className="truncate">
                  {token?.consultationType === "REMOTE"
                    ? "Video Consultation"
                    : "In-Hospital Visit"}
                </span>
              </div>

              {/* TOKEN NUMBER */}
              <h1
                className="
                text-6xl 
                sm:text-6xl 
                md:text-7xl 
                lg:text-9xl
                font-black tracking-tighter text-white leading-none
              "
              >
                #{token.tokenNumber}
              </h1>

              {/* MESSAGE */}
              <div className="flex items-start sm:items-center gap-3 text-white/90">
                <div
                  className={`shrink-0 p-2 sm:p-3 rounded-xl ${
                    isCalled
                      ? "bg-emerald-400/30 animate-bounce"
                      : "bg-white/20"
                  }`}
                >
                  {isCalled ? (
                    <Bell size={18} className="sm:w-[22px] sm:h-[22px]" />
                  ) : (
                    <Timer size={18} className="sm:w-[22px] sm:h-[22px]" />
                  )}
                </div>

                <p
                  className="
                  text-sm 
                  sm:text-base 
                  md:text-base 
                  lg:text-xl
                  font-semibold italic leading-snug
                "
                >
                  {isCalled ? (
                    token?.consultationType === "REMOTE" ? (
                      "Doctor is ready. Please join the video call."
                    ) : (
                      "It’s your turn. Please proceed to the consultation room."
                    )
                  ) : token?.minMinutes === undefined ||
                    token?.maxMinutes === undefined ? (
                    "Please wait. You will receive updates shortly."
                  ) : (
                    `About ${token.minMinutes}–${token.maxMinutes} minutes remaining`
                  )}
                </p>
              </div>
            </div>

            {/* ================= RIGHT CARD ================= */}
            <motion.div
              initial={{ opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="
              w-full 
              lg:max-w-md
              bg-black/25 backdrop-blur-2xl 
              rounded-[1.4rem] 
              sm:rounded-[1.5rem] 
              md:rounded-[1.6rem] 
              lg:rounded-[2rem]
              p-5 
              sm:p-5 
              md:p-5 
              lg:p-7
              border border-white/10
            "
            >
              {/* HEADER */}
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-white/40 text-[10px] font-black uppercase tracking-[0.22em]">
                  Queue Progress
                </h4>

                <RefreshCcw
                  size={14}
                  className="text-white/30 animate-spin-slow"
                />
              </div>

              {/* STEPPER */}
              <div className="relative flex justify-between px-2 mb-8">
                <div className="absolute top-4 left-0 w-full h-1 bg-white/10 rounded-full" />

                <motion.div
                  className="absolute top-4 left-0 h-1 bg-emerald-400 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{
                    width: isCalled
                      ? "100%"
                      : isNear
                      ? "60%"
                      : "20%",
                  }}
                  transition={{ duration: 0.9 }}
                />

                {[
                  { label: "Queue", active: true },
                  { label: "Near", active: isNear || isCalled },
                  {
                    label: "Calling",
                    active: isCalled,
                    pulse: isCalled,
                  },
                ].map((step, i) => (
                  <div
                    key={i}
                    className="relative z-10 flex flex-col items-center gap-2"
                  >
                    <div
                      className={`h-8 w-8 rounded-full border-4 border-slate-900 flex items-center justify-center transition-all
                      ${
                        step.active ? "bg-emerald-400" : "bg-white/10"
                      }
                      ${
                        step.pulse
                          ? "animate-pulse scale-110 shadow-[0_0_16px_rgba(52,211,153,0.6)]"
                          : ""
                      }`}
                    >
                      {step.active && (
                        <UserCheck
                          size={14}
                          className="text-slate-900"
                        />
                      )}
                    </div>

                    <span
                      className={`text-[9px] sm:text-[10px] font-bold uppercase ${
                        step.active ? "text-white" : "text-white/30"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* FOOTER */}
              <div className="pt-5 border-t border-white/10 flex justify-between items-end gap-4">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span
                      className="
                      text-4xl 
                      sm:text-4xl 
                      md:text-[42px] 
                      lg:text-5xl
                      font-black text-white
                    "
                    >
                      {token?.waitingCount ?? 0}
                    </span>

                    <span className="text-emerald-400 text-[10px] sm:text-xs font-bold mb-1">
                      AHEAD
                    </span>
                  </div>

                  <p className="text-[9px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest">
                    Patients Remaining
                  </p>
                </div>

                <div className="flex gap-2 sm:gap-2 md:gap-2 lg:gap-3">
                  <button className="flex items-center gap-2 px-4 sm:px-5 py-3 bg-white text-slate-900 rounded-xl text-xs font-bold hover:bg-teal-50 transition-all active:scale-95">
                    <QrCode size={15} />
                    QR
                  </button>

                  <button
                    onClick={onConsulationClick}
                    disabled={
                      !isCalled ||
                      token?.consultationType !== "REMOTE"
                    }
                    className={`
                      p-3 rounded-xl text-white transition-all active:scale-95
                      ${
                        !isCalled ||
                        token?.consultationType !== "REMOTE"
                          ? "bg-white/5 opacity-40 cursor-not-allowed pointer-events-none"
                          : "bg-white/10 hover:bg-white/20"
                      }
                    `}
                  >
                    <Video size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 w-full flex flex-col items-center text-center space-y-8"
          >
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="h-20 w-20 sm:h-24 sm:w-24 rounded-[2rem] bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center"
            >
              <Ticket size={42} />
            </motion.div>

            <div className="max-w-md">
              <h2 className="text-2xl sm:text-3xl font-black text-gray-800 dark:text-white mb-3">
                No Active Token
              </h2>

              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Booking takes less than 30 seconds. Choose a
                department to begin.
              </p>
            </div>

            <button
              onClick={() => setShowCreateTokenModal(true)}
              className="group flex items-center gap-4 bg-teal-600 hover:bg-teal-700 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-2xl font-bold shadow-xl transition-all hover:-translate-y-1 active:scale-95"
            >
              Generate Token
              <ChevronRight className="group-hover:translate-x-2 transition-transform" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}