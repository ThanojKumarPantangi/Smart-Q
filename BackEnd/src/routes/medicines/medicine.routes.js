import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";

import {
  createMedicine,
  searchMedicines,
  getMedicineById,
  updateMedicine,
  deleteMedicine,
  getAllMedicines,
} from "../../controllers/medicines/medicine.controller.js";

const router = express.Router();

router.post(
  "/",
  ...protect("ADMIN"),
  createMedicine
);

router.get(
  "/search",
  ...protect("ADMIN", "DOCTOR"),
  searchMedicines
);

router.get(
  "/:id",
  ...protect("ADMIN", "DOCTOR"),
  getMedicineById
);

router.put(
  "/:id",
  ...protect("ADMIN"),
  updateMedicine
);

router.delete(
  "/:id",
  ...protect("ADMIN"),
  deleteMedicine
);

router.get(
  "/",
  ...protect("ADMIN"),
  getAllMedicines
);

export default router;