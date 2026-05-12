import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  createVisitController,
  getPatientVisitsController,
} from "../../controllers/visit/visit.controller.js";

const router = express.Router();

router.post(
  "/",
  ...protect("DOCTOR"),
  createVisitController
);

router.get(
  "/patient/:patientId",
  ...protect("DOCTOR", "ADMIN"),
  getPatientVisitsController
);

router.get(
  "/me",
  ...protect("PATIENT"),
  getPatientVisitsController
);

export default router;