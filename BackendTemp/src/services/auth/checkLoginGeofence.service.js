import { isInsideHospital } from "../../utils/geofenceValidator.util.js";

export const validateLoginGeofence = async (user, req) => {
  if (user.role !== "ADMIN" && user.role !== "DOCTOR") {
    return true;
  }

  try {
    await isInsideHospital(req);
    return true;
  } catch (err) {
    throw {
      message: err.message,
      code: err.code || "LOCATION_CHECK_FAILED",
      statusCode: 403,
    };
  }
};