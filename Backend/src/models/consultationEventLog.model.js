import mongoose from "mongoose";

/* =========================================
   EVENT LOG SCHEMA
========================================= */

const consultationEventLogSchema =
  new mongoose.Schema(
    {
      /* =================================
         SESSION
      ================================= */

      sessionId: {
        type:mongoose.Schema.Types.ObjectId,
        ref:"ConsultationSession",
        required: true,
        index: true,
      },

      /* =================================
         EVENT
      ================================= */

      eventType: {
        type: String,
        required: true,
        index: true,
      },

      severity: {
        type: String,
        enum: [
          "INFO",

          "WARNING",

          "CRITICAL",

          "SECURITY",
        ],

        default: "INFO",

        index: true,
      },

      /* =================================
         ACTOR
      ================================= */

      actor: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        default: null,

        index: true,
      },

      actorType: {
        type: String,

        enum: [
          "DOCTOR",

          "PATIENT",

          "ADMIN",

          "SYSTEM",
        ],

        default: "SYSTEM",

        index: true,
      },

      /* =================================
         METADATA
      ================================= */

      metadata: {
        type:
          mongoose.Schema.Types.Mixed,

        default: {},
      },

      /* =================================
         TIMESTAMP
      ================================= */

      timestamp: {
        type: Date,

        default:
          Date.now,

        index: true,
      },
    },

    {
      timestamps: true,
    }
  );

/* =========================================
   INDEXES
========================================= */

consultationEventLogSchema.index({
  sessionId: 1,

  timestamp: -1,
});

consultationEventLogSchema.index({
  eventType: 1,

  timestamp: -1,
});

consultationEventLogSchema.index({
  actor: 1,

  timestamp: -1,
});

consultationEventLogSchema.index({
  severity: 1,

  timestamp: -1,
});

/* =========================================
   EXPORT
========================================= */

export default mongoose.model(
  "ConsultationEventLog",
  consultationEventLogSchema
);