import { Router } from "express";

import { protect } from "../../middlewares/protectedRoute.middleware.js";
import { tokenLimiter } from "../../middlewares/rateLimiter.middleware.js";

import {
  getConsultationByRoomId,
  getConsultationByTokenId,
  getMyActiveConsultation,
  forceEndConsultation,
  getConsultationStatus,
  getConsultationJoinData,
} from "../../controllers/consultation/consultation.controller.js";

const router = Router();

/* =========================================
   GET MY ACTIVE CONSULTATION
   GET /api/consultation/me/active
========================================= */

router.get(
  "/me/active",
  tokenLimiter,
  ...protect(
    "DOCTOR",
    "PATIENT",
    "ADMIN"
  ),
  getMyActiveConsultation
);

/* =========================================
   GET CONSULTATION BY TOKEN ID
   GET /api/consultation/token/:tokenId
========================================= */

router.get(
  "/token/:tokenId",
  tokenLimiter,
  ...protect(
    "DOCTOR",
    "PATIENT",
    "ADMIN"
  ),
  getConsultationByTokenId
);

/* =========================================
   GET JOIN READY DATA
   GET /api/consultation/:roomId/join
========================================= */

router.get(
  "/:roomId/join",
  tokenLimiter,
  ...protect(
    "DOCTOR",
    "PATIENT",
    "ADMIN"
  ),
  getConsultationJoinData
);

/* =========================================
   GET CONSULTATION STATUS
   GET /api/consultation/:roomId/status
========================================= */

router.get(
  "/:roomId/status",
  tokenLimiter,
  ...protect(
    "DOCTOR",
    "PATIENT",
    "ADMIN"
  ),
  getConsultationStatus
);

/* =========================================
   FORCE END CONSULTATION
   PATCH /api/consultation/:roomId/force-end
========================================= */

router.patch(
  "/:roomId/force-end",
  tokenLimiter,
  ...protect(
    "DOCTOR",
    "ADMIN"
  ),
  forceEndConsultation
);

/* =========================================
   GET CONSULTATION BY ROOM ID
   GET /api/consultation/:roomId
========================================= */

router.get(
  "/:roomId",
  tokenLimiter,
  ...protect(
    "DOCTOR",
    "PATIENT",
    "ADMIN"
  ),
  getConsultationByRoomId
);

export default router;