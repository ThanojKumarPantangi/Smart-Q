import Visit from "../../models/visit.model.js";
import Token from "../../models/token.model.js";

export const createVisit = async ({
  tokenId,
  doctorId,
  symptoms,
  diagnosis,
  prescriptions = [],
  followUpDate,
  vitals,
}) => {
  const token = await Token.findById(tokenId)
    .populate("patient")
    .populate("department");

  if (!token) throw new Error("Token Not Found");

  // Check if visit already exists
  const existingVisit = await Visit.findOne({ token: tokenId });
  if (existingVisit) {
    throw new Error("Visit already created for this token");
  }

  if (token.status !== "CALLED" && token.status !== "COMPLETED") {
    throw new Error("Token is not in the valid state for visit creation");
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