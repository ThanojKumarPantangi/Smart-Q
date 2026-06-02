import mongoose from "mongoose";

const prescriptionSchema = new mongoose.Schema(
  {
    // Reference to medicine catalog
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medicine",
    },

    // Snapshot fields (preserved forever)
    medicineName: {
      type: String,
      trim: true,
    },

    form: {
      type: String,
      trim: true,
    },

    strength: {
      type: String,
      trim: true,
    },

    dosage: {
      type: String,
      trim: true,
    },

    frequency: {
      type: String,
      trim: true,
    },

    duration: {
      type: String,
      trim: true,
    },

    instructions: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const visitSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },

    token: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Token",
      required: true,
      unique: true,
    },

    symptoms: {
      type: String,
      trim: true,
    },

    diagnosis: {
      type: String,
      trim: true,
    },

    vitals: {
      temperature: String,
      bp: String,
      pulse: String,
      weight: String,
    },

    // QR lookup identifier
    prescriptionUid: {
      type: String,
      unique: true,
      sparse: true,
    },

    prescriptions: {
      type: [prescriptionSchema],
      default: [],
    },

    followUpDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Query optimization indexes
visitSchema.index({ patient: 1, createdAt: -1 });
visitSchema.index({ doctor: 1, createdAt: -1 });

export default mongoose.model("Visit", visitSchema);