import authMiddleware from "./auth.middleware.js";
import roleMiddleware from "./role.middleware.js";

export const protect = (...roles) => {
  // Only authentication
  if (roles.length === 0) {
    return [
      authMiddleware,
    ];
  }

  // Authentication + role checking
  return [
    authMiddleware,
    roleMiddleware(...roles),
  ];
};