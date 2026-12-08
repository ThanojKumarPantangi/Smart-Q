import SecurityEvent from "../../models/auth/securityEvent.model.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { securityAlertTemplate } from "../../emailTemplates/securityAlertTemplate.js";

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
        ? "âš ï¸ Urgent Security Alert"
        : "Security Alert",
    html,
  });
};