import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  createTemplate,
  getTemplates,
  updateTemplate,
  deleteTemplate,
  matchTemplateMedicine,
} from "../../controllers/medicines/medicine.controller.js";

const router = express.Router();

router.post(
  "/",
  ...protect("DOCTOR"),
  createTemplate
);

router.get(
  "/",
  ...protect("DOCTOR"),
  getTemplates
);

router.delete(
  "/:id",
  ...protect("DOCTOR"),
  deleteTemplate
);

router.put(
  "/:id",
  ...protect("DOCTOR"),
  updateTemplate
);

router.get(
  "/match",
  ...protect("DOCTOR"),
  matchTemplateMedicine
);

export default router;