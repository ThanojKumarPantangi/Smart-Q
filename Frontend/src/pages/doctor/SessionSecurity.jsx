import  { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  CheckCheck,
  ShieldAlert,
  CheckCircle2,
  Bell,
  Loader2,
  ShieldX,
} from "lucide-react";

import SessionCard from "../../components/session/SessionCard";
import TrustedDeviceCard from "../../components/session/TrustedDeviceCard.jsx";
import LogoutAllButton from "../../components/session/LogoutAllButton";
import { showToast } from '../../utils/toastBus.js';
import {getDevice} from "../../utils/deviceAgent.js"

import {
  getMySessionApi,
  getTrustedDevicesApi,
  getSecurityEventsApi,
  markSecurityEventAsReadApi,
  markAllSecurityEventsAsReadApi,
} from "../../api/session.api";

/* -------------------------------------------------------------------------- */
/*                             Constants & Variants                            */
/* -------------------------------------------------------------------------- */

const TABS = {
  SESSIONS: "sessions",
  TRUSTED: "trusted",
  ACTIVITY: "activity",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
};

/* -------------------------------------------------------------------------- */
/*                               Premium Loader                                */
/* -------------------------------------------------------------------------- */

function Loader({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          className="absolute inset-0 rounded-full border-t-2 border-b-2 border-emerald-500/70"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
          className="absolute inset-2 rounded-full border-l-2 border-r-2 border-blue-500/70"
        />
        <ShieldCheck className="w-6 h-6 text-gray-700 dark:text-gray-300 animate-pulse" />
      </div>

      <motion.p
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="mt-6 text-sm text-gray-500 dark:text-gray-400 font-medium"
      >
        {text}
      </motion.p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                           TrustedDevicesTab                                */
/* -------------------------------------------------------------------------- */

function TrustedDevicesTab() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDeviceId, setCurrentDeviceId] = useState("");

  const fetchTrustedDevices = async () => {
    try {
      setLoading(true);

      const res = await getTrustedDevicesApi();

      setDevices(res?.data?.devices || []);
      setCurrentDeviceId(res?.data?.currentDeviceId || "");
    } catch (error) {
      console.error("Failed to fetch trusted devices", error);

      showToast({
        type: "error",
        message:
          error?.response?.data?.message ||
          "Failed to fetch trusted devices",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrustedDevices();
  }, []);

  if (loading) {
    return (
      <Loader text="Loading trusted devices..." />
    );
  }

  return (
    <div className="min-h-[40vh]">
      <main className="max-w-5xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="text-emerald-500 w-8 h-8" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Trusted Devices
            </h2>
          </div>

          <p className="text-gray-500 dark:text-gray-400">
            Manage remembered devices that can skip
            extra verification.
          </p>
        </motion.div>

        {devices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
            <ShieldCheck className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">
              No trusted devices found
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {devices.map((device) => (
                <motion.div
                  key={device._id}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                >
                  <TrustedDeviceCard
                    device={device}
                    onRemove={() =>
                      setDevices((prev) =>
                        prev.filter(
                          (d) =>
                            d.deviceId !==
                            device.deviceId
                        )
                      )
                    }
                    isCurrent={device.deviceId === currentDeviceId}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            SessionSecurityTab                               */
/* -------------------------------------------------------------------------- */
function SessionSecurityTab() {
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState("");
  const [loading, setLoading] = useState(true); 

  // Fetch sessions + two-step initial state
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);

        const res = await getMySessionApi();

        setSessions(res?.data?.sessions || []);
        setCurrentSessionId(res?.data?.currentSessionId || "");
      } catch (error) {
        console.error("Failed to fetch sessions", error);
        showToast({
          type: "error",
          message: error?.response?.data?.message || "Failed to fetch sessions",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  // Inline loader (non-blocking)
  if (loading) {
    return <Loader text="Loading secure sessions..." />;
  }

  return (
    <>
      <div className="min-h-[40vh]">
        <main className="max-w-5xl mx-auto space-y-8">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Left side */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <ShieldCheck className="text-emerald-500 w-8 h-8" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Security & Sessions</h2>
              </div>

              <p className="text-gray-500 dark:text-gray-400">
                Manage your active sessions and log out of devices you don&apos;t recognize.
              </p>
            </div>

   
          </motion.div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {sessions?.map((session) => (
                <motion.div key={session._id} variants={itemVariants} initial="hidden" animate="visible" exit="exit" layout>
                  <SessionCard
                    session={session}
                    isCurrent={session._id === currentSessionId}
                    onLogout={() => setSessions((prev) => prev.filter((s) => s._id !== session._id))}
                    onRemove={()=>setSessions((prev) =>
                      prev.map((s) =>
                        s.deviceId === session.deviceId
                          ? { ...s, isTrusted: false, trustExpiresAt: null }
                          : s
                      )
                    )}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-800">
            {/* Keep LogoutAllButton visually consistent with other actions */}
            <div className="w-full md:w-auto">
              <LogoutAllButton className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 shadow-sm w-full md:w-auto" />
            </div>
          </motion.div>
        </main>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                            SecurityActivityTab                              */
/* -------------------------------------------------------------------------- */
function SecurityActivityTab() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  function generateDescription(event) {
    switch (event.type) {
      case "SUSPICIOUS_LOGIN":
        return `Suspicious login detected from ${event.country} (IP: ${event.ip})`;

      case "NEW_DEVICE":
        return `New device login detected (${event.userAgent})`;

      case "FAILED_LOGIN":
        return `Multiple failed login attempts detected`;

      default:
        return "Security event detected";
    }
  }

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getSecurityEventsApi();
      setEvents(res.data.events || res.data || []);
    } catch (err) {
      console.error("Failed to fetch events", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleMarkAsRead = async (id) => {
    try {
      // Optimistic UI update
      setEvents((prev) => prev.map((event) => (event._id === id ? { ...event, isRead: true } : event)));
      await markSecurityEventAsReadApi(id);
    } catch (err) {
      console.error("Failed to mark as read", err);
      // revert by refetch
      fetchEvents();
    }
  };

  const handleMarkAll = async () => {
    try {
      setMarkingAll(true);
      await markAllSecurityEventsAsReadApi();
      setEvents((prev) => prev.map((e) => ({ ...e, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read", err);
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = events.filter((e) => !e.isRead).length;

  if (loading) {
    return <Loader text="Analyzing activity logs..." />;
  }

  return (
    <div className="min-h-[40vh]">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Security Activity</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Recent account and login activity</p>
              </div>
            </div>

            {unreadCount > 0 && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleMarkAll}
                disabled={markingAll}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200 shadow-sm disabled:opacity-70"
              >
                {markingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Mark all read
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Content */}
        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
            <Bell className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No security activity found</p>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <AnimatePresence mode="popLayout">
              {events.map((event) => {
                const isHighRisk = event.riskScore >= 90;
                const device = getDevice(event.userAgent);

                return (
                  <motion.div
                    key={event._id}
                    variants={itemVariants}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    whileHover={{ y: -2 }}
                    className={`p-5 rounded-2xl border transition-all duration-200 shadow-sm ${
                      event.isRead
                        ? "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800"
                        : isHighRisk
                        ? "bg-red-50/60 dark:bg-red-900/10 border-red-200 dark:border-red-800/50"
                        : "bg-blue-50/50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800/50"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      
                      {/* LEFT CONTENT */}
                      <div className="flex items-center gap-4">
                        
                        {/* ICON */}
                        <div
                          className={`
                            shrink-0
                            w-11 h-11
                            flex items-center justify-center
                            rounded-xl
                            transition-colors duration-200 
                            ${
                            event.isRead
                              ? "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                              : isHighRisk
                              ? "bg-red-600 text-white"
                              : "bg-blue-600 text-white"
                          }`}
                        >
                          {event.isRead ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : isHighRisk ? (
                            <ShieldX className="w-5 h-5" />
                          ) : (
                            <ShieldAlert className="w-5 h-5" />
                          )}
                        </div>

                        {/* TEXT CONTENT */}
                        <div>
                          {/* TITLE */}
                          <p
                            className={`font-medium text-base transition-colors duration-200 ${
                              event.isRead
                                ? "text-gray-700 dark:text-gray-300"
                                : "text-gray-900 dark:text-gray-100"
                            }`}
                          >
                            {event.type.replaceAll("_", " ")}
                          </p>

                          {/* DESCRIPTION */}
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {generateDescription(event)}
                          </p>

                          {/* META BADGES */}
                          <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">

                            {event.ip && (
                              <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800">
                                🌐 {event.ip}
                              </span>
                            )}

                            {event.country && (
                              <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800">
                                📍 {event.country}
                              </span>
                            )}

                            {event.riskScore !== undefined && (
                              <span
                                className={`px-2 py-1 rounded font-medium ${
                                  event.riskScore >= 90
                                    ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                                    : "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
                                }`}
                              >
                                ⚠️ Risk: {event.riskScore}
                              </span>
                            )}

                            {event.userAgent && (
                              <span className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-800">
                                💻 {device.fullName}
                              </span>
                            )}
                          </div>

                          {/* TIME */}
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2.5 font-medium">
                            {new Date(event.createdAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                        </div>
                      </div>

                      {/* RIGHT ACTION */}
                      {!event.isRead ? (
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleMarkAsRead(event._id)}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 shrink-0"
                        >
                          Mark read
                        </motion.button>
                      ) : (
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <div className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCheck className="w-4 h-4" />
                            Reviewed
                          </div>

                          {event.readAt && (
                            <span className="text-[10px] text-gray-400">
                              {new Date(event.readAt).toLocaleTimeString()}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Parent SecuritySection                        */
/* -------------------------------------------------------------------------- */
export default function SecuritySection() {
  const [activeTab, setActiveTab] = useState(TABS.SESSIONS);

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300 pb-12">

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header and Small Box Tab Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Security</h1>
            <p className="text-sm text-gray-500 mt-1">Manage account security settings and review activity.</p>
          </div>

          <div className="inline-flex bg-gray-200/60 dark:bg-gray-800/60 rounded-xl p-1 shrink-0 self-start sm:self-auto">
            <button
              onClick={() => setActiveTab(TABS.SESSIONS)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === TABS.SESSIONS ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"}`}
            >
              Sessions & Settings
            </button>

            <button
              onClick={() => setActiveTab(TABS.ACTIVITY)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === TABS.ACTIVITY ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"}`}
            >
              Activity
            </button>

            <button
              onClick={() => setActiveTab(TABS.TRUSTED)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === TABS.TRUSTED
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              }`}
            >
              Trusted Devices
            </button>
          </div>
        </div>

        {/* Tab contents with smooth scale/fade animation */}
        <div>
          <AnimatePresence mode="wait">
            {activeTab === TABS.SESSIONS && (
              <motion.div key="sessions" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.24 }}>
                <SessionSecurityTab />
              </motion.div>
            )}

            {activeTab === TABS.ACTIVITY && (
              <motion.div key="activity" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.24 }}>
                <SecurityActivityTab />
              </motion.div>
            )}

            {activeTab === TABS.TRUSTED && (
              <motion.div
                key="trusted"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
              >
                <TrustedDevicesTab />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}