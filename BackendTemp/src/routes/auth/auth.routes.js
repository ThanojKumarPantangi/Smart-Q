import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  login,
  refreshTokenController,
  logoutController,
  doctorSignupController,
  signupController,
  getMe,
  trustDeviceController,
  removeTrustController,
} from "../../controllers/auth/auth.controller.js";

import {
  verifyMfaController,
  setupMfaController,
  confirmMfaController,
  recoverMfaController,
  adminResetMfaController,
  getRecoveryPreviewController,
  toggleTwoStepController,
} from "../../controllers/auth/mfa.controller.js";

import  {
  verifyLoginAction,
  checkLoginVerificationStatus,
  getLoginVerificationDetails,
  resendLoginVerification,
} from "../../controllers/auth/loginVerification.controller.js";

import { authLimiter,globalLimiter,pollingLimiter } from "../../middlewares/rateLimiter.middleware.js";
import { otpRateLimit } from "../../middlewares/otpRateLimit.middleware.js"

const router = express.Router();

router.post(
  "/login",
  authLimiter,
  login
);

router.post(
  "/verify-login-action",
  authLimiter,
  verifyLoginAction
);

router.get(
  "/get-login-verification",
  authLimiter,
  getLoginVerificationDetails
);

router.get(
  "/check-login-verification",
  pollingLimiter,
  checkLoginVerificationStatus
);

router.post(
  "/resend-login-verification",
  otpRateLimit,
  resendLoginVerification
);

router.post(
  "/refresh",
  globalLimiter,
  refreshTokenController
);

router.post(
  "/logout",
  logoutController
);

router.get(
  "/me",
  globalLimiter,
  ...protect("PATIENT", "DOCTOR", "ADMIN"),
  getMe
);

router.post(
  "/signup",
  authLimiter,
  signupController
);

router.post(
  "/doctor-signup",
  authLimiter,
  doctorSignupController
);

router.post(
  "/verify-mfa",
  authLimiter,
  verifyMfaController
);

router.post(
  "/setup-mfa",
  authLimiter,
  setupMfaController
);

router.post(
  "/confirm-mfa",
  authLimiter,
  confirmMfaController
);

router.post(
  "/recover-mfa",
  authLimiter,
  recoverMfaController
);

router.post(
  "/admin/reset-mfa/:userId",
  authLimiter,
  ...protect("ADMIN"),
  adminResetMfaController
);

router.post(
  "/recovery-preview",
  getRecoveryPreviewController
);

router.post(
  "/toggle-mfa",
  authLimiter,
  ...protect("PATIENT"),
  toggleTwoStepController
);

router.post(
  "/device/trust",
  globalLimiter,
  ...protect("PATIENT", "DOCTOR", "ADMIN"),
  trustDeviceController
);

router.post(
  "/device/remove-trust",
  globalLimiter,
  ...protect("PATIENT", "DOCTOR", "ADMIN"),
  removeTrustController
);

export default router;