import SecurityEvent from "../../models/securityEvent.model.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { securityAlertTemplate } from "../../emailTemplates/securityAlertTemplate.js";
import {triggerPushNotification} from "../../controllers/notification/pushNotification.controller.js"

export const createSecurityEvent = async ({
  user,
  type,
  ip,
  country,
  deviceId,
  userAgent,
  riskScore,
}) => {
  await SecurityEvent.create({
    user: user._id,
    type,
    ip,
    country,
    deviceId,
    userAgent,
    riskScore,
  });
};

export const sendSecurityEmail = async ({
  user,
  ip,
  country,
  deviceId,
  riskScore,
}) => {
  const riskLevel =
    riskScore >= 80
      ? "High"
      : riskScore >= 50
      ? "Medium"
      : "Low";

  const riskColor =
    riskLevel === "High"
      ? "#ef4444"
      : riskLevel === "Medium"
      ? "#f59e0b"
      : "#10b981";

  const riskBg =
    riskLevel === "High"
      ? "#fef2f2"
      : riskLevel === "Medium"
      ? "#fffbeb"
      : "#ecfdf5";

  const html = securityAlertTemplate({
    userName: user.name,
    ip,
    country,
    deviceId,
    riskLevel,
    riskScore,
    riskColor,
    riskBg,
  });

  await sendEmail({
    to: user.email,
    subject:
      riskLevel === "High"
        ? "⚠️ Urgent Security Alert"
        : "Security Alert",
    html,
  });

  triggerPushNotification({
    userId: user._id,
    title:
      riskLevel === "High"
        ? "Urgent Security Alert"
        : "Security Alert",
    body:
      riskLevel === "High"
        ? "Suspicious login detected. Please review your active sessions."
        : "A new login was detected on your account.",
    url: "/patient/sessions",
  }).catch(() => {});
};