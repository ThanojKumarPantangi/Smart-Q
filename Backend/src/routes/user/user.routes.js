import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  changePasswordController,
  changePhoneController,
  forgotPasswordController,
  resetPasswordController,
  sendSecurityPasswordReset,
} from "../../controllers/user/user.controller.js";

import {
  authLimiter,
  tokenLimiter,
} from "../../middlewares/rateLimiter.middleware.js";

const router = express.Router();

router.patch(
  "/change-password",
  ...protect("ADMIN", "DOCTOR", "PATIENT"),
  changePasswordController
);

router.patch(
  "/change-phone",
  ...protect("ADMIN", "DOCTOR", "PATIENT"),
  changePhoneController
);

router.post(
  "/forgot-password",
  tokenLimiter,
  forgotPasswordController
);

router.post(
  "/reset-password",
  authLimiter,
  resetPasswordController
);

router.post(
  "/send-security-password-reset",
  tokenLimiter,
  sendSecurityPasswordReset
);

export default router;