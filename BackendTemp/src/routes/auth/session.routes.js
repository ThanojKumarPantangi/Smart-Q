import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  getMyActiveSessions,
  getTrustedDevices,
  getTrustedDeviceInfo,
  logoutSessionById,
  logoutAllMySessions,
  getSecurityEvents,
  markSecurityEventAsRead,
  markAllSecurityEventsAsRead
} from "../../controllers/auth/session.controller.js";

const router = express.Router();

router.get(
  "/my-sessions",
  ...protect("PATIENT", "ADMIN", "DOCTOR"),
  getMyActiveSessions
);

router.get(
  "/trusted-devices",
  ...protect("PATIENT", "ADMIN", "DOCTOR"),
  getTrustedDevices
);

router.get(
  "/trusted-info",
  ...protect("PATIENT", "ADMIN", "DOCTOR"),
  getTrustedDeviceInfo
);

router.post(
  "/logout/:sessionId",
  ...protect("PATIENT", "ADMIN", "DOCTOR"),
  logoutSessionById
);

router.post(
  "/logout-all",
  ...protect("PATIENT", "ADMIN", "DOCTOR"),
  logoutAllMySessions
);

router.get(
  "/security-events",
  ...protect("PATIENT", "ADMIN", "DOCTOR"),
  getSecurityEvents
);

router.patch(
  "/security-events/:id/read",
  ...protect("PATIENT", "ADMIN", "DOCTOR"),
  markSecurityEventAsRead
);

router.patch(
  "/security-events/mark-all-read",
  ...protect("PATIENT", "ADMIN", "DOCTOR"),
  markAllSecurityEventsAsRead
);

export default router;