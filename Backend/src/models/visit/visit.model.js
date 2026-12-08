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
      maxlength: 200,
    },

    form: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    strength: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    dosage: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    frequency: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    duration: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    instructions: {
      type: String,
      trim: true,
      maxlength: 500,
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
      maxlength: 2000,
    },

    diagnosis: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    vitals: {
      temperature: { type: String, trim: true, maxlength: 30 },
      bp: { type: String, trim: true, maxlength: 30 },
      pulse: { type: String, trim: true, maxlength: 30 },
      weight: { type: String, trim: true, maxlength: 30 },
    },

    prescriptions: {
      type: [prescriptionSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 50,
        message: "Maximum 50 prescriptions allowed per visit",
      },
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
visitSchema.index({ createdAt: -1 });

export default mongoose.model("Visit", visitSchema);