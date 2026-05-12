import redis from "../config/redisClient.js";
import { Ratelimit } from "@upstash/ratelimit";

/* ---------- Helper ---------- */
const createRateLimit = (requests, duration, message) => {
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(requests, duration),
    analytics: true,
    prefix: "ratelimit",
  });

  return async (req, res, next) => {
    try {
      const identifier =
        req.user?.id ||
        req.headers["x-forwarded-for"] ||
        req.ip ||
        "anonymous";

      const { success, limit, remaining, reset } =
        await limiter.limit(identifier);

      if (!success) {
        return res.status(429).json({
          message,
        });
      }

      next();
    } catch (error) {
      console.error("Rate limit error:", error);
      next(); // fail open
    }
  };
};

/* ---------- Global limiter ---------- */
export const globalLimiter = createRateLimit(
  300,
  "10 m",
  "Too many requests. Please try again later."
);

/* ---------- Auth & OTP limiter ---------- */
export const authLimiter = createRateLimit(
  10,
  "10 m",
  "Too many attempts. Please try again later."
);

/* ---------- Token creation limiter ---------- */
export const tokenLimiter = createRateLimit(
  3,
  "15 m",
  "Too many token requests. Please wait."
);

/* ---------- Polling limiter ---------- */
export const pollingLimiter = createRateLimit(
  150,
  "10 m",
  "Too many verification status checks. Please login again."
);