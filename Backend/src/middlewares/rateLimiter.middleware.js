import redis from "../config/redisClient.js";
import { Ratelimit } from "@upstash/ratelimit";

/* ---------- Helper ---------- */
const createRateLimit = (
  requests,
  duration,
  message,
  type = "sliding"
) => {
  const limiter = new Ratelimit({
    redis,

    // lighter for polling routes
    limiter:
      type === "fixed"
        ? Ratelimit.fixedWindow(requests, duration)
        : Ratelimit.slidingWindow(requests, duration),

    // disable analytics to avoid extra redis keys
    analytics: false,

    prefix: "ratelimit",
  });

  return async (req, res, next) => {
    try {
      // normalize ip
      const ip =
        req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
        req.ip ||
        "anonymous";

      // prefer logged-in user id
      const identifier = ip || req.user?.id;

      const { success } = await limiter.limit(identifier);

      if (!success) {
        return res.status(429).json({
          message,
        });
      }

      next();
    } catch (error) {
      console.error("Rate limit error:", error);

      // fail open
      next();
    }
  };
};

/* ---------- Global limiter ---------- */
export const globalLimiter = createRateLimit(
  300,
  "10 m",
  "Too many requests. Please try again later.",
  "fixed"
);

/* ---------- Auth & OTP limiter ---------- */
export const authLimiter = createRateLimit(
  100,
  "10 m",
  "Too many attempts. Please try again later.",
  "sliding"
);

/* ---------- Token creation limiter ---------- */
export const tokenLimiter = createRateLimit(
  10,
  "15 m",
  "Too many token requests. Please wait.",
  "sliding"
);

/* ---------- Polling limiter ---------- */
export const pollingLimiter = createRateLimit(
  150,
  "10 m",
  "Too many verification status checks. Please login again.",
  "fixed"
);