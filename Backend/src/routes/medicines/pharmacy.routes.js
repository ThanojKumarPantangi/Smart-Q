import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  generateAccess,
  getVisitPrescriptionController,
  createPharmacyOrderController,
} from "../../controllers/medicines/pharmacy.controller.js";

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

router.get(
  "/prescription/:identifier",
  // ...protect("ADMIN"),
  getVisitPrescriptionController
);

router.post(
  "/orders",
  ...protect("ADMIN"),
  createPharmacyOrderController
);

export default router;