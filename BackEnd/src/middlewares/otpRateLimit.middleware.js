import redis from "../config/redisClient.js";
import { Ratelimit } from "@upstash/ratelimit";

/* ---------- OTP Limiter ---------- */
/*
   3 OTP requests per 10 minutes per email
*/

const otpLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "10 m"),
  analytics: true,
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

    const identifier = `otp:${email.toLowerCase().trim()}`;

    const { success, limit, remaining, reset } =
      await otpLimiter.limit(identifier);

    if (!success) {
      return res.status(429).json({
        message: "Too many OTP requests. Please try again later.",
      });
    }

    next();
  } catch (error) {
    console.error("OTP rate limiter error:", error);

    next(); // fail open
  }
};