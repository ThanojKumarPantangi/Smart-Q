import redis from "../config/redisClient.js";
import { Ratelimit } from "@upstash/ratelimit";

/* ---------- OTP Limiter ---------- */
/*
   3 OTP requests per 10 minutes per email
*/

const otpLimiter = new Ratelimit({
  redis,

  // lighter and enough for OTP protection
  limiter: Ratelimit.fixedWindow(3, "10 m"),

  // avoid extra redis analytics keys
  analytics: false,

  prefix: "otp-limit",
});

export const otpRateLimit = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    // normalize email
    const normalizedEmail = email.toLowerCase().trim();

    const identifier = `otp:${normalizedEmail}`;

    const { success } = await otpLimiter.limit(identifier);

    if (!success) {
      return res.status(429).json({
        message: "Too many OTP requests. Please try again later.",
      });
    }

    next();
  } catch (error) {
    console.error("OTP rate limiter error:", error);

    // fail open
    next();
  }
};