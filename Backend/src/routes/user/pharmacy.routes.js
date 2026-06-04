import express from "express";

import {
  generateAccess,
  scanQr,
  scanCode,
  completePurchase,
} from "../../controllers/user/pharmacy.controller.js";

const router = express.Router();

router.get(
  "/visit/:visitId/access",
  generateAccess
);

router.post(
  "/scan",
  scanQr
);

router.post(
  "/scan-code",
  scanCode
);

router.post(
  "/complete",
  completePurchase
);

export default router;