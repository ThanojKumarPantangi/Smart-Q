import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  generateAccess,
  scanQr,
  scanCode,
  completePurchase,
} from "../../controllers/user/pharmacy.controller.js";

import {
  authLimiter
} from "../../middlewares/rateLimiter.middleware.js";


const router = express.Router();

router.get(
  "/visit/:visitId/access",
  authLimiter,
  ...protect("PATIENT"),
  generateAccess
);

router.post(
  "/scan",
  ...protect("ADMIN"),
  scanQr
);

router.post(
  "/scan-code",
  ...protect("ADMIN"),
  scanCode
);

router.post(
  "/complete",
  ...protect("ADMIN"),
  completePurchase
);

export default router;