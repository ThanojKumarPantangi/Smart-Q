import mongoose from "mongoose";
import Visit from "../../models/visit/visit.model.js";
import Token from "../../models/queue/token.model.js";

export const createVisit = async ({
  tokenId,
  doctorId,
  doctorDepartmentId,
  symptoms,
  diagnosis,
  prescriptions = [],
  followUpDate,
  vitals,
}) => {
  if (!mongoose.Types.ObjectId.isValid(tokenId)) {
    throw new Error("Invalid token ID");
  }

  const token = await Token.findById(tokenId)
    .populate("patient", "_id")
    .populate("department", "_id");

  if (!token) throw new Error("Token Not Found");

  if (token.status !== "CALLED" && token.status !== "COMPLETED") {
    throw new Error("Token is not in the valid state for visit creation");
  }

  // Verify doctor ownership / department
  if (token.assignedDoctor) {
    if (token.assignedDoctor.toString() !== doctorId.toString()) {
      throw new Error("Access denied: token is assigned to another doctor");
    }
  } else if (
    doctorDepartmentId &&
    token.department?._id?.toString() !== doctorDepartmentId.toString()
  ) {
    throw new Error("Access denied: token belongs to a different department");
  }

  if (!Array.isArray(prescriptions)) {
    throw new Error("Prescriptions must be an array");
  }

  if (prescriptions.length > 50) {
    throw new Error("Too many prescriptions (maximum 50 allowed)");
  }

  // Check if visit already exists
  const existingVisit = await Visit.findOne({ token: tokenId }).select("_id").lean();
  if (existingVisit) {
    throw new Error("Visit already created for this token");
  }

  const normalizedPrescriptions = prescriptions.map((p) => ({
    medicine: p.medicineId || null,
    medicineName: p.medicineName || "",
    form: p.form || "",
    strength: p.strength || "",
    dosage: p.dosage || "",
    frequency: p.frequency || "",
    duration: p.duration || "",
    instructions: p.instructions || "",
  }));

  return await Visit.create({
    patient: token.patient._id,
    doctor: doctorId,
    department: token.department._id,
    token: token._id,
    symptoms,
    diagnosis,
    prescriptions: normalizedPrescriptions,
    followUpDate,
    vitals,
  });
};

export const getPatientVisitsService = async (
  patientId,
  { limit = 10 } = {}
) => {
  return Visit.find({ patient: patientId })
    .populate("doctor", "name")
    .populate("department", "name")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};