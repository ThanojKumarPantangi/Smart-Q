import { motion } from "framer-motion";
import {
  Monitor,
  Smartphone,
  MapPin,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

import { RemoveTrustApi } from "../../api/session.api";
import { getDevice } from "../../utils/deviceAgent.js";
import getTimeLeft from "../../utils/timeLeft.js";
import { showToast } from "../../utils/toastBus.js";

export default function TrustedDeviceCard({
  device,
  onRemove,
  isCurrent,
}) {
  const [removing, setRemoving] = useState(false);

  const handleRemoveTrust = async () => {
    if (removing) return;

    try {
      setRemoving(true);

      const res = await RemoveTrustApi({
        deviceId: device.deviceId,
      });

      showToast({
        type: "success",
        message:
          res?.data?.message ||
          "Trust removed successfully",
      });

      onRemove?.();
    } catch (error) {
      console.error("Remove trust failed", error);

      showToast({
        type: "error",
        message:
          error?.response?.data?.message ||
          "Failed to remove trust",
      });
    } finally {
      setRemoving(false);
    }
  };

  const parsedDevice = getDevice(device.userAgent);

  const isMobile = /mobile|iphone|android/i.test(
    parsedDevice?.fullName || ""
  );

  const locationText = [
    device?.lastCountry,
  ]
    .filter(Boolean)
    .join(", ");

  const timeLeft = getTimeLeft(
    device.trustExpiresAt
  );

  const getColorClasses = (status) => {
    switch (status) {
      case "safe":
        return "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30";

      case "warning":
        return "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-500/20 dark:text-yellow-400 dark:border-yellow-500/30";

      case "danger":
        return "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30";

      case "expired":
        return "bg-gray-200 text-gray-600 border-gray-300 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-600";

      default:
        return "";
    }
  };

  const ip = device?.lastIp;

  const maskedIP = ip?.includes(":")
    ? ip.split(":").slice(0, 2).join(":") + ":..."
    : ip?.split(".").slice(0, 2).join(".") + "...";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      className="
        relative
        flex flex-col sm:flex-row
        items-start sm:items-center
        gap-4
        p-5
        rounded-2xl
        border
        overflow-hidden
        transition-all duration-300
        bg-white border-slate-200 shadow-sm
        dark:bg-[#1a1a1a] dark:border-white/5 dark:shadow-2xl
      "
    >
      {/* LEFT */}
      <div className="flex items-start gap-4 flex-1 min-w-0">
        {/* Icon */}
        <div
          className="
            shrink-0 p-3.5 rounded-2xl
            bg-emerald-500/10 text-emerald-600
            dark:text-emerald-400
            dark:bg-emerald-500/20
          "
        >
          {isMobile ? (
            <Smartphone size={24} strokeWidth={2} />
          ) : (
            <Monitor size={24} strokeWidth={2} />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Device Name */}
          <h3
            className="
              font-bold
              text-sm sm:text-lg
              text-slate-900 dark:text-white
              overflow-hidden text-ellipsis whitespace-nowrap
              max-w-full
            "
            title={parsedDevice?.fullName}
          >
            {parsedDevice?.fullName ||
              "Unknown Device"}
          </h3>

          {/* Trusted Badge */}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {isCurrent && (
              <span 
                className="
                  inline-flex items-center gap-1 mt-1
                  px-2 py-0.5
                  text-[11px] font-bold uppercase tracking-wider
                  rounded-md
                  bg-emerald-100 text-emerald-700
                  border border-emerald-200
                  dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30
                "
              >
                <ShieldCheck size={12} />
                Current Device
              </span>
            )}

            <span
              className={`
                inline-flex items-center gap-1 mt-1
                px-2 py-0.5
                text-[11px] font-bold uppercase tracking-wider
                rounded-md border
                ${getColorClasses(timeLeft?.status)}
              `}
            >
              <ShieldCheck size={12} />
              {timeLeft?.status === "expired"
                ? "Trust expired"
                : `Trusted ${timeLeft?.label ? `• ${timeLeft.label}` : ""}`}
            </span>
          </div>

          {/* Meta */}
          <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1">
            {/* IP + Location */}
            <div className="flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 min-w-0">
              <MapPin size={14} />

              <div className="min-w-0">
                <span className="font-mono truncate block">
                  {maskedIP || "Unknown IP"}
                </span>

                {locationText && (
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate block">
                    {locationText}
                  </span>
                )}
              </div>
            </div>

            {/* Last Used */}
            <div className="flex items-center gap-1.5 text-sm font-medium text-slate-400 dark:text-slate-500">
              <Clock size={14} />

              <span>
                {new Date(
                  device.lastUsedAt
                ).toLocaleDateString([], {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* RIGHT */}
      <div className="shrink-0 w-full sm:w-auto mt-3 sm:mt-0">
        <motion.button
          whileTap={{ scale: 0.95 }}
          disabled={removing}
          onClick={handleRemoveTrust}
          className={`
            w-full sm:w-auto
            flex items-center justify-center gap-2
            px-4 py-2.5
            rounded-xl
            text-sm font-semibold
            transition-all
            ${
              removing
                ? "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-white/5"
                : "text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white dark:text-blue-400 dark:bg-blue-400/10 dark:hover:bg-blue-500"
            }
          `}
        >
          <ShieldCheck size={16} />
          {removing
            ? "Updating..."
            : "Remove Trust"}
        </motion.button>
      </div>
    </motion.div>
  );
}