import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  startConsultation,
  getConsultation,
  endConsultation,
} from "../../controllers/consultation/consultation.controller.js";

const router = express.Router();

router.post(
  "/start",
  ...protect("DOCTOR"),
  startConsultation
);

router.get(
  "/:tokenId",
  ...protect("PATIENT", "DOCTOR"),
  getConsultation
);

router.post(
  "/end",
  ...protect("DOCTOR", "PATIENT"),
  endConsultation
);

export default router;