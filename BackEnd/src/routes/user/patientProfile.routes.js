import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  getMyPatientProfileController,
  getPatientQrController,
  getPatientProfileForDoctorController,
  updateMyPatientProfileController,
} from "../../controllers/user/patientProfile.controller.js";

const router = express.Router();

router.get(
  "/me",
  ...protect("PATIENT"),
  getMyPatientProfileController
);

router.get(
  "/my-qr",
  ...protect("PATIENT"),
  getPatientQrController
);

router.get(
  "/:patientId",
  ...protect("ADMIN", "DOCTOR"),
  getPatientProfileForDoctorController
);

router.post(
  "/me",
  ...protect("PATIENT"),
  updateMyPatientProfileController
);

export default router;