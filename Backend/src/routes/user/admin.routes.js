import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  createDepartment,
  updateDepartmentStatus,
  createDoctor,
  updateDepartmentSettings,
  verifyDoctor,
  getNotVerifiedDoctors,
  getDoctorById,
  getDoctors,
  markDoctorOnLeave,
  markDoctorAvailable,
  markDoctorInactive,
  activateDoctor,
  createAdminController,
  getDepartmentsStatus,
  getAdminDashboardSummary,
  updateDoctorDepartments,
  verifyPatientQrController,
  lookupUserByPhoneOrEmail,
  getUserByIdentifierController,
} from "../../controllers/user/admin.controller.js";

const router = express.Router();

router.post(
  "/department",
  ...protect("ADMIN"),
  createDepartment
);

router.patch(
  "/verify-doctor",
  ...protect("ADMIN"),
  verifyDoctor
);

router.post(
  "/doctor",
  ...protect("ADMIN"),
  createDoctor
);

router.patch(
  "/:departmentId",
  ...protect("ADMIN"),
  updateDepartmentSettings
);

router.patch(
  "/departments/:doctorId",
  ...protect("ADMIN"),
  updateDoctorDepartments
);

router.patch(
  "/doctor/on-leave",
  ...protect("ADMIN", "DOCTOR"),
  markDoctorOnLeave
);

router.patch(
  "/doctor/return-from-leave",
  ...protect("ADMIN", "DOCTOR"),
  markDoctorAvailable
);

router.patch(
  "/doctor/activate",
  ...protect("ADMIN"),
  activateDoctor
);

router.patch(
  "/doctor/inactive",
  ...protect("ADMIN"),
  markDoctorInactive
);

router.post(
  "/create-admin",
  ...protect("ADMIN"),
  createAdminController
);

router.get(
  "/departments/status",
  ...protect("ADMIN"),
  getDepartmentsStatus
);

router.get(
  "/doctor/not-verified",
  ...protect("ADMIN"),
  getNotVerifiedDoctors
);

router.get(
  "/dashboard/summary",
  ...protect("ADMIN"),
  getAdminDashboardSummary
);

router.patch(
  "/departments/:departmentId/status",
  ...protect("ADMIN"),
  updateDepartmentStatus
);

router.get(
  "/doctor/:doctorId",
  ...protect("ADMIN"),
  getDoctorById
);

router.get(
  "/doctors",
  ...protect("ADMIN"),
  getDoctors
);

router.post(
  "/verify-patient-qr",
  ...protect("ADMIN"),
  verifyPatientQrController
);

router.get(
  "/lookup",
  ...protect("ADMIN"),
  lookupUserByPhoneOrEmail
);

router.get(
  "/user",
  ...protect("ADMIN"),
  getUserByIdentifierController
);

export default router;