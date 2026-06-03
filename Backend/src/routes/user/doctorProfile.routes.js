import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  getMyDoctorProfile,
  getDoctorProfileById,
  updateMyDoctorProfile,
  adminUpdateDoctorProfile,
  getPublicDoctors,
  getDoctorProfilePatientByUserId
} from "../../controllers/user/doctorProfile.controller.js";

const router = express.Router();

/**
 * Doctor → get own profile
 */
router.get(
  "/me",
  ...protect("DOCTOR"),
  getMyDoctorProfile
);

/**
 * PATIENT → get public doctors list
 */
router.get(
  "/doctors",
  ...protect("PATIENT"),
  getPublicDoctors
);

/**
 * Doctor → save own profile (create/update)
 */
router.post(
  "/me",
  ...protect("DOCTOR"),
  updateMyDoctorProfile
);

/**
 * Admin → save any doctor profile
 */
router.post(
  "/:userId",
  ...protect("ADMIN"),
  adminUpdateDoctorProfile
);

/**
 * Admin → get doctor profile by userId
 */
router.get(
  "/:userId",
  ...protect("ADMIN"),
  getDoctorProfileById
);

/**
 * PATIENT → get doctor profile by userId
 */
router.get(
  "/patient/:userId",
  ...protect("PATIENT"),
  getDoctorProfilePatientByUserId
);

export default router;