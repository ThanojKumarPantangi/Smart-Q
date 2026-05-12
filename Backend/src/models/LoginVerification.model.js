import mongoose from "mongoose";

const loginVerificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    tokenHash: {
      type: String,
      required: true,
      index: true,
    },

    // Original login-attempt device (VERY IMPORTANT)
    deviceId: {
      type: String,
      default: null
    },

    // Optional stronger device validation
    deviceSecret: {
      type: String,
      default: null,
    },

    // Human-readable location
    location: {
      city: { type: String, default: null },
      region: { type: String, default: null },
      country: { type: String, default: null },
      timezone: { type: String, default: null },
    },

    // Original login attempt IP
    ipAddress: {
      type: String,
      default: null,
    },

    // Original login attempt browser/device info
    userAgent: {
      type: String,
      default: null,
    },

    // Risk score from login evaluation
    riskScore: {
      type: Number,
      default: 0,
    },

    // Better than used: true/false
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "DENIED"],
      default: "PENDING",
      index: true,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    deniedAt: {
      type: Date,
      default: null,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // auto delete when expired
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "LoginVerification",
  loginVerificationSchema
);