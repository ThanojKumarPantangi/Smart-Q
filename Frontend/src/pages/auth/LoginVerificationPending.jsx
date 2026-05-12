import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  LogOut,
  Loader2,
  Info,
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { checkLoginVerificationStatusApi,resendLoginVerificationApi,meApi } from "../../api/auth.api.js";
import { subscribeUserToPush } from "@/utils/pushNotification";
import { showToast } from "../../utils/toastBus.js";
import {setUser} from "@/features/auth/authSlice.js"
import {useAppDispatch} from "@/app/hooks.js";
import {useAuth} from "@/hooks/useAuth.js";

export default function LoginVerificationPending() {
  // States: APPROVED || EXPIRED || BLOCKED || INVALID || PENDING
  const [status, setStatus] = useState("pending");
  const [resendCooldown, setResendCooldown] = useState(0);
  const intervalRef = useRef(null);
  const timeoutRef = useRef(null);

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { logout } = useAuth();

  // Only email shown
  const userEmail = sessionStorage.getItem("userEmail");

  /*
   -----------------------------------
   RESEND COOLDOWN TIMER
   -----------------------------------
  */

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(mins).padStart(2, "0")}:${String(
      secs
    ).padStart(2, "0")}`;
  };

  useEffect(() => {

    const savedExpiry = localStorage.getItem(
      "loginVerificationResendExpiry"
    );

    if (savedExpiry) {
      const remainingSeconds = Math.ceil(
        (Number(savedExpiry) - Date.now()) / 1000
      );

      if (remainingSeconds > 0) {
        setTimeout(() => {
          setResendCooldown(remainingSeconds);
        }, 0);
      } else {
        localStorage.removeItem(
          "loginVerificationResendExpiry"
        );
      }
    }

    const timer = setInterval(() => {
      const savedExpiry = localStorage.getItem(
        "loginVerificationResendExpiry"
      );

      if (!savedExpiry) return;

      const remainingSeconds = Math.ceil(
        (Number(savedExpiry) - Date.now()) / 1000
      );

      if (remainingSeconds > 0) {
        setResendCooldown(remainingSeconds);
      } else {
        setResendCooldown(0);
        localStorage.removeItem(
          "loginVerificationResendExpiry"
        );
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  /*
   -----------------------------------
   STOP POLLING FUNCTION
   -----------------------------------
  */
  const stopPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  /*
   -----------------------------------
   CHECK VERIFICATION STATUS
   -----------------------------------
  */

  const navigateBasedOnRole = (role) => {
    if (role === "ADMIN") navigate("/admin/dashboard");
    else if (role === "DOCTOR") navigate("/doctor/dashboard");
    else navigate("/patient/dashboard");
  };

  const checkVerificationStatus = async () => {
    try {

      const res = await checkLoginVerificationStatusApi();

      const currentStatus = res?.data?.status;

      if (currentStatus === "APPROVED") {
        stopPolling();
        setStatus("success");

        localStorage.removeItem(
          "loginVerificationPollingExpiry"
        );

        localStorage.removeItem(
          "loginVerificationResendExpiry"
        );

        sessionStorage.removeItem("userEmail");
        
        setTimeout(async() => {
          const userRes = await meApi();

          dispatch(setUser(userRes.data));

          navigateBasedOnRole(userRes?.data?.role);

          subscribeUserToPush(userRes.data?._id).catch(console.error);
          
        }, 2000);
      }

      else if (currentStatus === "BLOCKED") {
        stopPolling();
        setStatus("blocked");
      }

      else if (currentStatus === "EXPIRED") {
        stopPolling();
        setStatus("expired");
      }

      else if (currentStatus === "INVALID") {
        stopPolling();
        setStatus("expired");
      }

      else {
        // Only PENDING continues polling
        setStatus("pending");
      }

    } catch (error) {
      stopPolling();
      showToast({
        type:"error",
        message:error?.response?.data?.message || "Something went wrong. Please try again."
      })
      console.error("Polling error:", error);
    }
  };

  /*
   -----------------------------------
   START POLLING ON PAGE LOAD
   -----------------------------------
  */
  useEffect(() => {
    const POLLING_DURATION = 5 * 60 * 1000; // 5 mins

    const startPolling = () => {
      let savedExpiry = localStorage.getItem(
        "loginVerificationPollingExpiry"
      );

      // First time only
      if (!savedExpiry) {
        savedExpiry =
          Date.now() + POLLING_DURATION;

        localStorage.setItem(
          "loginVerificationPollingExpiry",
          savedExpiry
        );
      }

      const remainingTime =
        Number(savedExpiry) - Date.now();

      // Already expired
      if (remainingTime <= 0) {
        localStorage.removeItem(
          "loginVerificationPollingExpiry"
        );

        stopPolling();
        setStatus("expired");

        showToast({
          type: "info",
          message:
            "Verification session expired. Please login again.",
        });

        return;
      }

      // First immediate check
      checkVerificationStatus();

      // Poll every 5 sec
      intervalRef.current = setInterval(() => {
        checkVerificationStatus();
      }, 5000);

      // Auto stop using remaining time
      timeoutRef.current = setTimeout(() => {
        stopPolling();

        localStorage.removeItem(
          "loginVerificationPollingExpiry"
        );

        setStatus("expired");

        showToast({
          type: "info",
          message:
            "Verification session expired. Please login again.",
        });
      }, remainingTime);
    };

    startPolling();

    return () => {
      stopPolling();
    };
  }, []);

  /*
   -----------------------------------
   RESEND EMAIL
   -----------------------------------
  */
  const handleResend = async () => {
    try {
      if (resendCooldown !== 0) return;

      showToast({
        type: "info",
        message: "Resending verification email...",
      });

      const response = await resendLoginVerificationApi();

      if (response?.data?.success) {
        const expiryTime =
          Date.now() + 10 * 60 * 1000;

        localStorage.setItem(
          "loginVerificationResendExpiry",
          expiryTime
        );

        setResendCooldown(600);

        showToast({
          type: "success",
          message:
            response?.data?.message ||
            "Verification email resent successfully.",
        });
      } else {
        sessionStorage.removeItem("userEmail");
        showToast({
          type: "error",
          message:
            response?.data?.message ||
            "Failed to resend verification email.Please login again.",
        });
      }
    } catch (error) {
      showToast({
        type: "error",
        message:
          error?.response?.data?.message ||
          "Failed to resend verification email.Please login again.",
      });
    }
  };

  /*
   -----------------------------------
   OPTIONAL MANUAL CHECK BUTTON
   -----------------------------------
  */
  const handleManualCheck = async () => {
    setStatus("polling");
    await checkVerificationStatus();
  };

  /*
   -----------------------------------
   CANCEL LOGIN
   -----------------------------------
  */
  const handleLogout = () => {
    stopPolling();
    logout();
    sessionStorage.removeItem("userEmail");
    navigate("/login");
  };

  /*
   -----------------------------------
   ANIMATION VARIANTS
   -----------------------------------
  */
  const containerVariants = {
    hidden: {
      opacity: 0,
      y: 20,
      scale: 0.98,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        damping: 25,
        stiffness: 300,
        staggerChildren: 0.08,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      transition: {
        duration: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 10,
    },
    visible: {
      opacity: 1,
      y: 0,
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex items-center justify-center p-4 sm:p-6 relative overflow-hidden transition-colors duration-300">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -right-[10%] w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[90px]" />
        <div className="absolute top-[60%] -left-[10%] w-[400px] h-[400px] rounded-full bg-violet-600/10 blur-[90px]" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={status}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="relative z-10 w-full max-w-lg bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-[2rem] shadow-2xl overflow-hidden"
        >
          <div
            className={`h-1.5 w-full ${
              status === "success"
                ? "bg-emerald-500"
                : status === "blocked"
                ? "bg-rose-500"
                : status === "expired"
                ? "bg-amber-500"
                : "bg-blue-600"
            }`}
          />

          <div className="p-6 sm:p-10">
            {(status === "pending" || status === "polling") && (
              <>
                <div className="text-center flex flex-col items-center">
                  <motion.div variants={itemVariants} className="relative mb-6">
                    <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping" />

                    <div className="relative w-20 h-20 rounded-full bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 flex items-center justify-center">
                      <Mail className="w-9 h-9 text-blue-600 dark:text-blue-500" />

                      <div className="absolute -bottom-1 -right-1 bg-white dark:bg-slate-900 rounded-full p-1 border border-slate-200 dark:border-slate-700">
                        <ShieldAlert className="w-5 h-5 text-amber-500" />
                      </div>
                    </div>
                  </motion.div>

                  <motion.h1
                    variants={itemVariants}
                    className="text-2xl sm:text-3xl font-bold mb-3"
                  >
                    Verify Your Login
                  </motion.h1>

                  <motion.p
                    variants={itemVariants}
                    className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-md leading-relaxed"
                  >
                    We sent a secure verification email to your registered
                    email address. Please approve this login request to continue.
                  </motion.p>
                </div>

                <div className="mt-8 mb-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                      <Mail className="w-5 h-5 text-slate-500" />
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wider font-medium text-slate-500">
                        Email Sent To
                      </p>
                      <p className="text-sm sm:text-base font-semibold">
                        {userEmail}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleManualCheck}
                    disabled={status === "polling"}
                    className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-medium"
                  >
                    {status === "polling" ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Checking verification...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-5 h-5" />
                        I Have Verified
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={handleResend}
                      disabled={resendCooldown > 0}
                      className="rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700"
                    >
                      {resendCooldown > 0
                        ? `Resend in ${formatTime(resendCooldown)}`
                        : "Resend Email"}
                    </button>

                    <button
                      onClick={handleLogout}
                      className="rounded-xl px-4 py-3 border border-slate-200 dark:border-slate-700"
                    >
                      Cancel Login
                    </button>
                  </div>
                </div>

                <div className="mt-8 text-center">
                  <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
                    <Info className="w-4 h-4" />
                    Didn’t receive the email? Check spam folder.
                  </p>
                </div>
              </>
            )}

            {status === "success" && (
              <div className="py-10 text-center">
                <CheckCircle className="w-16 h-16 mx-auto text-emerald-500 mb-4" />
                <h2 className="text-2xl font-bold mb-3">Login Approved</h2>
                <p>Redirecting to dashboard...</p>
              </div>
            )}

            {status === "blocked" && (
              <div className="py-10 text-center">
                <AlertTriangle className="w-16 h-16 mx-auto text-rose-500 mb-4" />
                <h2 className="text-2xl font-bold mb-3">Login Blocked</h2>
                <p>This login attempt was denied.</p>
              </div>
            )}

            {status === "expired" && (
              <div className="py-10 text-center">
                <Clock className="w-16 h-16 mx-auto text-amber-500 mb-4" />
                <h2 className="text-2xl font-bold mb-3">
                  Verification Expired
                </h2>
                <p>Please request a new verification link.</p>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}