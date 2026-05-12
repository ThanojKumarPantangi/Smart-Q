import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import { tokenLimiter } from "../../middlewares/rateLimiter.middleware.js";

import {
  callNextTokenController,
  createTokenController,
  completeCurrentTokenController,
  skipCurrentTokenController,
  cancelTokenController,
  getMyCurrentTokenController,
  getMyUpcomingTokens,
  previewTokenNumber,
  getPatientTokenHistoryController,
  getDoctorQueueSummaryController,
} from "../../controllers/queue/queue.controller.js";

const router = express.Router();

router.post(
  "/",
  tokenLimiter,
  ...protect("PATIENT", "ADMIN"),
  createTokenController
);

router.post(
  "/doctor/call-next",
  ...protect("DOCTOR"),
  callNextTokenController
);

router.post(
  "/doctor/complete",
  ...protect("DOCTOR"),
  completeCurrentTokenController
);

router.post(
  "/doctor/skip",
  ...protect("DOCTOR"),
  skipCurrentTokenController
);

router.patch(
  "/:id/cancel",
  ...protect("ADMIN", "PATIENT"),
  cancelTokenController
);

router.get(
  "/my",
  ...protect("PATIENT"),
  getMyCurrentTokenController
);

router.get(
  "/my/upcoming",
  ...protect("PATIENT"),
  getMyUpcomingTokens
);

router.get(
  "/preview",
  ...protect("ADMIN", "PATIENT"),
  previewTokenNumber
);

router.get(
  "/history",
  ...protect("PATIENT"),
  getPatientTokenHistoryController
);

router.get(
  "/dashboard/queue-summary",
  ...protect("DOCTOR", "ADMIN"),
  getDoctorQueueSummaryController
);

export default router;