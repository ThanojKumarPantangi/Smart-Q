import express from "express";
import { protect } from "../../middlewares/protectedRoute.middleware.js";
import { getAllDepartments } from "../../controllers/department/department.controller.js";

const router = express.Router();

router.get(
  "/",
  ...protect("ADMIN", "PATIENT", "DOCTOR"),
  getAllDepartments
);

export default router;