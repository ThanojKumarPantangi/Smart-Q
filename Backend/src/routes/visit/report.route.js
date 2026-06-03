import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  downloadPrescriptionPdf,
} from "../../controllers/visit/report.controller.js";

const router = express.Router();

router.get(
  "/visit/:visitId/prescription-pdf",
  ...protect("PATIENT", "DOCTOR", "ADMIN"),
  downloadPrescriptionPdf
);

export default router;