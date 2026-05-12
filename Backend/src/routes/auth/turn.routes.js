import {Router} from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import { tokenLimiter } from "../../middlewares/rateLimiter.middleware.js";

const router = Router();

const rtcConfigController = (req, res) => {
  res.json({
    iceServers: [
      {
        urls: "stun:stun.l.google.com:19302",
      },
      {
        urls: process.env.TURN_URL,
        username: process.env.TURN_USERNAME,
        credential: process.env.TURN_PASSWORD,
      },
    ],
  });
};


router.get(
  "/",
  tokenLimiter,
  ...protect("DOCTOR", "PATIENT"),
  rtcConfigController
);

export default router;