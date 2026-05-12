import Token from "../models/token.model.js";
import { getStartOfISTDay } from "../utils/formatISTTime.util.js";

export const validateMusicAccess = async (req, res, next) => {
  try {

    const patientId = req.user.id;

    if (!patientId) {
      return res.status(401).json({
        message: "Unauthorized!",
      });
    }

    // IST start of today
    const todayStart = getStartOfISTDay(new Date());

    const tomorrowStart = new Date(todayStart);
    tomorrowStart.setDate(tomorrowStart.getDate() + 1);

    // Check if user has active token for today
    const activeToken = await Token.findOne({
      patient: patientId,
      appointmentDate: {
        $gte: todayStart,
        $lt: tomorrowStart,
      },
      status: "WAITING",
    });

    if (!activeToken) {
      return res.status(403).json({
        message:
          "Music access allowed only for patients with an active WAITING token today",
      });
    }

    // Attach token to req for later use
    req.activeToken = activeToken;

    next();
  } catch (error) {
    console.error("Music access middleware error:", error);

    return res.status(500).json({
      message: "Failed to validate music access",
    });
  }
};