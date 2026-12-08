import { RateLimiterMemory } from "rate-limiter-flexible";

/* ---------- Helper ---------- */
const createRateLimit = (points, durationSeconds, message, keyPrefix) => {
  const limiter = new RateLimiterMemory({
    points,
    duration: durationSeconds,
    keyPrefix,
  });

  return async (req, res, next) => {
    try {
      const ip =
        req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
        req.ip ||
        "anonymous";

      const identifier = req.user?.id ? `user:${req.user.id}` : `ip:${ip}`;

      await limiter.consume(identifier);
      next();
    } catch (rej) {
      if (rej && typeof rej.msBeforeNext === "number") {
        res.set("Retry-After", String(Math.ceil(rej.msBeforeNext / 1000)));
        return res.status(429).json({
          message,
        });
      }

      console.error("Rate limit error:", rej);
      // fail open
      next();
    }
  };
};

/* ---------- Global limiter ---------- */
export const globalLimiter = createRateLimit(
  300,
  10 * 60,
  "Too many requests. Please try again later.",
  "rl:global"
);

/* ---------- Auth & OTP limiter ---------- */
export const authLimiter = createRateLimit(
  100,
  10 * 60,
  "Too many attempts. Please try again later.",
  "rl:auth"
);

/* ---------- Token creation limiter ---------- */
export const tokenLimiter = createRateLimit(
  10,
  15 * 60,
  "Too many token requests. Please wait.",
  "rl:token"
);

/* ---------- Polling limiter ---------- */
export const pollingLimiter = createRateLimit(
  150,
  10 * 60,
  "Too many verification status checks. Please login again.",
  "rl:polling"
);