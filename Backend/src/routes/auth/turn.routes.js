import {Router} from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import { tokenLimiter } from "../../middlewares/rateLimiter.middleware.js";
import { generateTurnCredentials } from "../../utils/turnCredentials.util.js";

const router = Router();

const getTurnCredentials = async (req, res) => {
  try {
    const userId = req.user.id;

    const creds = generateTurnCredentials(userId);

    return res.status(200).json({
      success: true,
      iceServers: [
        {
          urls: ["stun:stun.l.google.com:19302"],
        },
        {
          urls: [
            process.env.TURN_URL,
            process.env.TURNS_URL,
          ].filter(Boolean),
          username: creds.username,
          credential: creds.credential,
        },
      ],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to generate TURN credentials",
    });
  }
};


router.get(
  "/",
  tokenLimiter,
  ...protect("DOCTOR", "PATIENT"),
  getTurnCredentials
);

export default router;