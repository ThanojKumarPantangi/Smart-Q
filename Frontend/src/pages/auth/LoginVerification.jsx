import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, AlertTriangle, Monitor, Globe, MapPin, 
  Clock, CheckCircle, XCircle, ShieldAlert, KeyRound, ArrowRight, Loader2, Info
} from 'lucide-react';

import {getDevice} from "../../utils/deviceAgent.js";
import {useNavigate} from "react-router-dom";
import {showToast} from "../../utils/toastBus.js";
import api from "../../api/axios.js";

import { verifyLoginActionApi,getLoginVerificationDetailsApi } from "../../api/auth.api.js"

export default function LoginVerification() {
  const navigate = useNavigate();
  const [pageState, setPageState] = useState('verifying');
  const [resetCooldown, setResetCooldown] = useState(0);

  const [loginDetails, setLoginDetails] = useState({
    userAgent: "",
    ipAddress: "",
    location: "",
    time: "",
  });

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);

    const token = searchParams.get("token");
    const uid = searchParams.get("uid");

    const verifyToken = async () => {
      try {
        if (!token || !uid) {
          setPageState("invalid");
          return;
        }

        const res = await getLoginVerificationDetailsApi({
          token,
          uid,
        });

        const data = res?.data?.data;

        setLoginDetails({
          userAgent: data?.userAgent || "Unknown device",
          ipAddress: data?.ipAddress || "Unknown IP",
          location: data?.location || "Unknown location",
          time: data?.createdAt
            ? new Date(data.createdAt).toLocaleString()
            : "Unknown time",
        });

        setPageState("idle");
      } catch (error) {
        const message =
          error?.response?.data?.message || "";

        if ( message.toLowerCase().includes("expired") ) {
          setPageState("expired");
        } else {
          setPageState("invalid");
        }
      }
    };

    verifyToken();
  }, []);

  const handleConfirm = async () => {
    try {
      setPageState("loading_yes");

      const searchParams = new URLSearchParams(
        window.location.search
      );

      const token = searchParams.get("token");
      const uid = searchParams.get("uid");

      const res = await verifyLoginActionApi({
        token,
        uid,
        action: "approve",
      });

      if (res?.data?.success) {
        setPageState("success");
      } else {
        setPageState("invalid");
      }
    } catch (error) {
      const message =
        error?.response?.data?.message || "";

      if (
        message.toLowerCase().includes("expired")
      ) {
        setPageState("expired");
      } else {
        setPageState("invalid");
      }
    }
  };

  const handleDeny = async () => {
    try {
      setPageState("loading_no");

      const searchParams = new URLSearchParams(
        window.location.search
      );

      const token = searchParams.get("token");
      const uid = searchParams.get("uid");

      const res = await verifyLoginActionApi({
        token,
        uid,
        action: "deny",
      });

      if (res?.data?.success) {
        setPageState("suspicious");
      } else {
        setPageState("invalid");
      }
    } catch (error) {
      const message =
        error?.response?.data?.message || "";

      if (
        message.toLowerCase().includes("expired")
      ) {
        setPageState("expired");
      } else {
        setPageState("invalid");
      }
    }
  };

  // Email Password Reset Link

  const handleResetPassword = async () => {
    try {
      showToast({
        type: "info",
        message: "Sending password reset email...",
      });

      const searchParams = new URLSearchParams(
        window.location.search
      );

      const uid = searchParams.get("uid");

      if (!uid) {
        showToast({
          type: "error",
          message: "User verification session not found.",
        });
        return;
      }

      const response = await api.post("/api/users/send-security-password-reset",{
        uid,
      });

      if (response?.data?.success) {
        const expiryTime = Date.now() + 5 * 60 * 1000;

        localStorage.setItem(
          "passwordResetExpiry",
          expiryTime.toString()
        );

        setResetCooldown(300);

        showToast({
          type: "success",
          message:
            response?.data?.message ||
            "Password reset email sent successfully. Please check your inbox.",
        });
      } else {
        showToast({
          type: "error",
          message:
            response?.data?.message ||
            "Failed to send password reset email.",
        });
      }
    } catch (error) {
      showToast({
        type: "error",
        message:
          error?.response?.data?.message ||
          "Failed to send password reset email.",
      });
    }
  };

  // Timer CountDown
  useEffect(() => {
    const savedExpiry = localStorage.getItem("passwordResetExpiry");

    if (!savedExpiry) return;

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.floor((Number(savedExpiry) - Date.now()) / 1000)
      );

      setResetCooldown(remaining);

      if (remaining <= 0) {
        localStorage.removeItem("passwordResetExpiry");
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, []);

  const device = getDevice(loginDetails?.userAgent);

  // Framer Motion variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: 'spring', damping: 25, stiffness: 300 }
    },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 sm:p-6 font-sans transition-colors duration-300">
      {/* Subtle background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 dark:bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-3xl"></div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={pageState}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="relative w-full max-w-lg bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-xl dark:shadow-2xl dark:shadow-black/50 border border-slate-200 dark:border-slate-800 rounded-[2rem] overflow-hidden"
        >
          {/* Top accent line */}
          <div className={`h-1.5 w-full ${
            pageState === 'success' ? 'bg-emerald-500' :
            pageState === 'suspicious' ? 'bg-rose-500' :
            (pageState === 'invalid' || pageState === 'expired') ? 'bg-slate-500' :
            'bg-blue-600 dark:bg-blue-500'
          }`} />

          <div className="p-8 sm:p-10">
            {/* INITIAL VERIFYING STATE */}
            {pageState === 'verifying' && (
              <div className="text-center py-12 flex flex-col items-center">
                <Loader2 className="w-12 h-12 text-blue-600 dark:text-blue-500 animate-spin mb-6" />
                <h2 className="text-2xl font-bold mb-2">Verifying Link</h2>
                <p className="text-slate-500 dark:text-slate-400">Please wait while we securely verify your session...</p>
              </div>
            )}

            {/* MAIN IDLE STATE (Needs user action) */}
            {(pageState === 'idle' || pageState === 'loading_yes' || pageState === 'loading_no') && (
              <>
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-500 mb-6 shadow-sm border border-blue-100 dark:border-blue-500/20">
                    <ShieldAlert className="w-8 h-8" />
                  </div>
                  
                  <div className="flex items-center gap-2 bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase mb-4 border border-amber-200 dark:border-amber-500/20">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    New Device Detected
                  </div>
                  
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
                    Was this you?
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
                    We detected a login attempt to your account from a new device or location. Please confirm if you recognize this activity.
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 mb-8 space-y-4">
            
                  <InfoRow
                    icon={<Monitor />}
                    label="Device"
                    value={device.fullName}
                  />

                  <InfoRow
                    icon={<MapPin />}
                    label="Location & IP"
                    value={`${loginDetails.location?.city}, ${loginDetails.location?.country} (${loginDetails.ipAddress})`}
                  />

                  <InfoRow 
                    icon={<Clock />} 
                    label="Time" 
                    value={loginDetails.time} 
                  />
                  
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleConfirm}
                    disabled={pageState !== 'idle'}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25 rounded-xl px-4 py-3.5 font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {pageState === 'loading_yes' ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <ShieldCheck className="w-5 h-5" />
                        Yes, It Was Me
                      </>
                    )}
                  </button>
                  
                  <button
                    onClick={handleDeny}
                    disabled={pageState !== 'idle'}
                    className="w-full flex items-center justify-center gap-2 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20 border border-rose-200 dark:border-rose-500/20 rounded-xl px-4 py-3.5 font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {pageState === 'loading_no' ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <AlertTriangle className="w-5 h-5" />
                        No, It Was Not Me
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-6 flex items-start gap-3 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                  <Info className="w-4 h-4 shrink-0 text-slate-400" />
                  <p>
                    If this wasn&apos;t you, we recommend clicking &quot;No&quot; immediately. We will block this device and guide you through securing your account.
                  </p>
                </div>
              </>
            )}

            {/* SUCCESS STATE */}
            {pageState === 'success' && (
              <div className="text-center py-8 flex flex-col items-center">
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-500 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold mb-3 text-emerald-700 dark:text-emerald-400">Device Authorized</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-8">
                  Thank you for verifying your login.This sign-in request has been approved successfully. You can now close this page. The login process will continue automatically on the device where you were signing in.
                </p>
                <button onClick={()=>navigate("/")} className="text-emerald-600 dark:text-emerald-500 font-medium hover:underline flex items-center gap-1">
                  Return to Home <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* SUSPICIOUS / NO STATE */}
            {pageState === 'suspicious' && (
              <div className="text-center py-8 flex flex-col items-center">
                <div className="w-20 h-20 bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-500 rounded-full flex items-center justify-center mb-6">
                  <AlertTriangle className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold mb-3 text-rose-700 dark:text-rose-400">Login Blocked</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-8">
                  We have blocked this login attempt. Since your password may be compromised, we strongly advise you to reset it immediately.
                </p>
                <button 
                  onClick={handleResetPassword} 
                  disabled={resetCooldown > 0}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl px-4 py-3.5 font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition-all">
                  <KeyRound className="w-5 h-5" />
                  {resetCooldown > 0
                    ? `Resend in ${Math.floor(resetCooldown / 60)}:${String(
                        resetCooldown % 60
                      ).padStart(2, "0")}`
                    : "Reset Password Now"}
                </button>
              </div>
            )}

            {/* EXPIRED OR INVALID STATES */}
            {(pageState === 'expired' || pageState === 'invalid') && (
              <div className="text-center py-8 flex flex-col items-center">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full flex items-center justify-center mb-6">
                  {pageState === 'expired' ? <Clock className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
                </div>
                <h2 className="text-2xl font-bold mb-3">
                  {pageState === 'expired' ? 'Link Expired' : 'Invalid Link'}
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mb-8">
                  {pageState === 'expired' 
                    ? 'This verification link has expired for your security. Please try logging in again to generate a new link.'
                    : 'This verification link is invalid or has already been used. Please try logging in again.'}
                </p>
              </div>
            )}
            
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// Helper component for rendering device details cleanly
function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-slate-400 dark:text-slate-500 [&>svg]:w-5 [&>svg]:h-5">
        {icon}
      </div>
      <div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider mb-0.5">
          {label}
        </div>
        <div className="text-sm font-medium text-slate-900 dark:text-slate-200">
          {value}
        </div>
      </div>
    </div>
  );
}