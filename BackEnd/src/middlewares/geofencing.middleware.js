import { isInsideHospital } from "../utils/geofenceValidator.util.js";

const geofenceMiddleware = async (req, res, next) => {
  const user = req.user;

  // Only ADMIN and DOCTOR need checking
  if (user.role !== "ADMIN" && user.role !== "DOCTOR") {
    return next();
  }

  try {
    const location = await isInsideHospital(req);

    next();
  } catch (err) {
    return res.status(403).json({
      message: err.message,
      code: err.code || "LOCATION_CHECK_FAILED",
    });
  }
};

export default geofenceMiddleware;