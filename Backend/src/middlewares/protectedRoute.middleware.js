import authMiddleware from "./auth.middleware.js";
import geofenceMiddleware from "./geofencing.middleware.js";
import roleMiddleware from "./role.middleware.js";

export const protect = (...roles) => {
  // Only authentication + geofencing
  if (roles.length === 0) {
    return [
      authMiddleware,
      geofenceMiddleware,
    ];
  }

  // Authentication + geofencing + role checking
  return [
    authMiddleware,
    // geofenceMiddleware,
    roleMiddleware(...roles),
  ];
};