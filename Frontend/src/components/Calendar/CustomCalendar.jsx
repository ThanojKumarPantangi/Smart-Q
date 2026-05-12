import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  X,
  ChevronDown,
} from "lucide-react";

const CustomCalendar = ({ selectedDate, onDateSelect }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isOpen, setIsOpen] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  // ---------- Helpers ----------
  const daysInMonth = (year, month) =>
    new Date(year, month + 1, 0).getDate();

  const firstDayOfMonth = (year, month) =>
    new Date(year, month, 1).getDay();

  const today = new Date();
  const currentRealYear = today.getFullYear();
  const currentRealMonth = today.getMonth();
  const currentRealDate = today.getDate();

  // ---------- Navigation ----------
  const handlePrevMonth = (e) => {
    e.stopPropagation();

    if (showMonthPicker || showYearPicker) return;

    setCurrentMonth(
      new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() - 1,
        1
      )
    );
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();

    if (showMonthPicker || showYearPicker) return;

    const nextMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      1
    );

    // Prevent moving into future month
    if (
      nextMonth.getFullYear() > currentRealYear ||
      (nextMonth.getFullYear() === currentRealYear &&
        nextMonth.getMonth() > currentRealMonth)
    ) {
      return;
    }

    setCurrentMonth(nextMonth);
  };

  // ---------- Month / Year ----------
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // Only current + previous years
  const RANGE = 12;

  const YEARS = Array.from(
    { length: RANGE + 1 },
    (_, i) => currentRealYear - i
  );

  // Only show completed months for current year
  const availableMonths =
    currentMonth.getFullYear() === currentRealYear
      ? months.slice(0, currentRealMonth + 1)
      : months;

  // ---------- Animation ----------
  const slideVariants = {
    enter: {
      x: 20,
      opacity: 0,
      scale: 0.95,
    },
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: {
      x: -20,
      opacity: 0,
      scale: 0.95,
    },
  };

  // ---------- Render Days ----------
  const renderDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const totalDays = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);
    const days = [];

    // Empty slots
    for (let i = 0; i < startDay; i++) {
      days.push(
        <div
          key={`empty-${i}`}
          className="h-9 w-9"
        />
      );
    }

    // Real days
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(
        2,
        "0"
      )}-${String(d).padStart(2, "0")}`;

      const isSelected = selectedDate === dateStr;

      const isToday =
        new Date().toISOString().slice(0, 10) === dateStr;

      // Prevent selecting future dates
      const isFutureDate =
        year > currentRealYear ||
        (year === currentRealYear &&
          month > currentRealMonth) ||
        (year === currentRealYear &&
          month === currentRealMonth &&
          d > currentRealDate);

      days.push(
        <motion.button
          key={d}
          layoutId={isSelected ? "selected-day" : undefined}
          whileHover={
            isFutureDate
              ? {}
              : {
                  scale: 1.1,
                  backgroundColor: isSelected
                    ? ""
                    : "rgba(0,0,0,0.05)",
                }
          }
          whileTap={
            isFutureDate ? {} : { scale: 0.9 }
          }
          onClick={(e) => {
            e.stopPropagation();

            if (isFutureDate) return;

            onDateSelect(dateStr);
            setIsOpen(false);
          }}
          className={`
            relative h-9 w-9 flex items-center justify-center rounded-full
            text-sm font-medium transition-colors

            ${
              isFutureDate
                ? "text-slate-300 cursor-not-allowed opacity-50"
                : isSelected
                ? "bg-teal-600 text-white shadow-md shadow-teal-500/30 font-bold z-10"
                : "text-slate-700 dark:text-slate-300"
            }

            ${
              !isSelected &&
              isToday &&
              !isFutureDate
                ? "text-teal-600 font-bold"
                : ""
            }
          `}
        >
          {d}

          {!isSelected &&
            isToday &&
            !isFutureDate && (
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-teal-500 rounded-full" />
            )}
        </motion.button>
      );
    }

    return days;
  };

  return (
    <div className="relative z-50">
      {/* Trigger Button */}
      <motion.button
        layout
        onClick={() => setIsOpen(!isOpen)}
        whileTap={{ scale: 0.98 }}
        className={`
          group flex items-center justify-between gap-3
          px-4 py-3 min-w-[200px]
          bg-white dark:bg-slate-900
          border rounded-2xl shadow-sm
          hover:shadow-md transition-all
          ${
            isOpen
              ? "border-teal-500 ring-2 ring-teal-500/10"
              : "border-slate-200 dark:border-slate-800 hover:border-teal-500/50"
          }
        `}
      >
        <div className="flex items-center gap-3">
          <div
            className={`p-2 rounded-lg ${
              selectedDate
                ? "bg-teal-50 text-teal-600"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <CalendarIcon size={18} />
          </div>

          <div className="flex flex-col items-start">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Date
            </span>

            <span
              className={`text-sm font-semibold ${
                selectedDate
                  ? "text-slate-800 dark:text-slate-100"
                  : "text-slate-500"
              }`}
            >
              {selectedDate
                ? new Date(
                    selectedDate
                  ).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Select Date"}
            </span>
          </div>
        </div>

        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </motion.button>

      {/* Popup */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-slate-900/20 backdrop-blur-sm md:hidden"
              onClick={() => setIsOpen(false)}
            />

            {/* Calendar Modal */}
            <motion.div
              initial={{
                opacity: 0,
                y: 10,
                scale: 0.95,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 10,
                scale: 0.95,
              }}
              transition={{
                type: "spring",
                duration: 0.4,
                bounce: 0,
              }}
              className="
                fixed inset-x-4 top-20 z-[70] mx-auto
                md:absolute md:top-full md:left-0 md:translate-y-2 md:mx-0
                w-[320px]
                bg-white dark:bg-slate-900
                border border-slate-100 dark:border-slate-800
                rounded-3xl shadow-2xl overflow-hidden
              "
            >
              <motion.div
                layout
                className="p-5"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handlePrevMonth}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                  >
                    <ChevronLeft size={18} />
                  </motion.button>

                  <motion.button
                    layout
                    onClick={() => {
                      if (showYearPicker) {
                        setShowYearPicker(false);
                        setShowMonthPicker(false);
                      } else if (showMonthPicker) {
                        setShowYearPicker(true);
                        setShowMonthPicker(false);
                      } else {
                        setShowMonthPicker(true);
                      }
                    }}
                    className="flex flex-col items-center group cursor-pointer"
                  >
                    <span className="text-sm font-bold">
                      {currentMonth.toLocaleString(
                        "default",
                        {
                          month: "long",
                        }
                      )}
                    </span>

                    <span className="text-xs text-slate-400">
                      {currentMonth.getFullYear()}
                    </span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleNextMonth}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                  >
                    <ChevronRight size={18} />
                  </motion.button>
                </div>

                {/* Views */}
                <div className="relative min-h-[280px]">
                  <AnimatePresence
                    mode="popLayout"
                    initial={false}
                  >
                    {/* Month Picker */}
                    {showMonthPicker && (
                      <motion.div
                        key="month-picker"
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: 0.2,
                        }}
                        className="absolute inset-0 grid grid-cols-3 gap-3 content-start"
                      >
                        {availableMonths.map(
                          (m, idx) => (
                            <motion.button
                              key={m}
                              whileHover={{
                                scale: 1.05,
                              }}
                              whileTap={{
                                scale: 0.95,
                              }}
                              onClick={() => {
                                setCurrentMonth(
                                  new Date(
                                    currentMonth.getFullYear(),
                                    idx,
                                    1
                                  )
                                );
                                setShowMonthPicker(
                                  false
                                );
                              }}
                              className={`
                                py-2 rounded-xl text-sm font-semibold
                                ${
                                  idx ===
                                  currentMonth.getMonth()
                                    ? "bg-teal-600 text-white"
                                    : "bg-slate-50 dark:bg-slate-800"
                                }
                              `}
                            >
                              {m}
                            </motion.button>
                          )
                        )}
                      </motion.div>
                    )}

                    {/* Year Picker */}
                    {showYearPicker && (
                      <motion.div
                        key="year-picker"
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{
                          duration: 0.2,
                        }}
                        className="absolute inset-0 grid grid-cols-4 gap-2 content-start overflow-y-auto max-h-[280px] pr-2"
                      >
                        {YEARS.map((year) => (
                          <motion.button
                            key={year}
                            whileHover={{
                              scale: 1.05,
                            }}
                            whileTap={{
                              scale: 0.95,
                            }}
                            onClick={() => {
                              const safeMonth =
                                year ===
                                currentRealYear
                                  ? Math.min(
                                      currentMonth.getMonth(),
                                      currentRealMonth
                                    )
                                  : currentMonth.getMonth();

                              setCurrentMonth(
                                new Date(
                                  year,
                                  safeMonth,
                                  1
                                )
                              );

                              setShowYearPicker(
                                false
                              );
                            }}
                            className={`
                              py-2 rounded-xl text-xs font-bold
                              ${
                                year ===
                                currentMonth.getFullYear()
                                  ? "bg-teal-600 text-white"
                                  : "bg-slate-50 dark:bg-slate-800"
                              }
                            `}
                          >
                            {year}
                          </motion.button>
                        ))}
                      </motion.div>
                    )}

                    {/* Calendar View */}
                    {!showMonthPicker &&
                      !showYearPicker && (
                        <motion.div
                          key="calendar-view"
                          variants={slideVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={{
                            duration: 0.2,
                          }}
                          className="absolute inset-0"
                        >
                          <div className="grid grid-cols-7 mb-2">
                            {[
                              "Su",
                              "Mo",
                              "Tu",
                              "We",
                              "Th",
                              "Fr",
                              "Sa",
                            ].map((d) => (
                              <div
                                key={d}
                                className="flex justify-center text-[10px] font-bold text-slate-400 uppercase"
                              >
                                {d}
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-7 gap-1 justify-items-center">
                            {renderDays()}
                          </div>
                        </motion.div>
                      )}
                  </AnimatePresence>
                </div>

                {/* Footer */}
                <AnimatePresence>
                  {selectedDate && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        height: 0,
                      }}
                      animate={{
                        opacity: 1,
                        height: "auto",
                      }}
                      exit={{
                        opacity: 0,
                        height: 0,
                      }}
                      className="mt-4 pt-4 border-t"
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDateSelect("");
                          setIsOpen(false);
                        }}
                        className="w-full py-2.5 rounded-xl text-xs font-bold text-rose-500 bg-rose-50"
                      >
                        <X
                          size={14}
                          className="inline mr-2"
                        />
                        Clear Selection
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomCalendar;