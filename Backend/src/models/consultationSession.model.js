import mongoose from "mongoose";

/* =========================================
   PARTICIPANT SUB SCHEMA
========================================= */

const participantSchema =
  new mongoose.Schema(
    {
      joinedAt: {
        type: Date,
        default: null,
      },

      leftAt: {
        type: Date,
        default: null,
      },

      socketId: {
        type: String,
        default: null,
      },

      connectionState: {
        type: String,

        enum: [
          "OFFLINE",

          "JOINED",

          "CONNECTING",

          "CONNECTED",

          "RECONNECTING",

          "LEFT",
        ],

        default: "OFFLINE",
      },

      reconnectCount: {
        type: Number,
        default: 0,
      },

      lastSeenAt: {
        type: Date,
        default: null,
      },

      deviceInfo: {
        browser: {
          type: String,
          default: null,
        },

        os: {
          type: String,
          default: null,
        },

        platform: {
          type: String,
          default: null,
        },
      },

      networkInfo: {
        avgRTT: {
          type: Number,
          default: 0,
        },

        packetLoss: {
          type: Number,
          default: 0,
        },

        jitter: {
          type: Number,
          default: 0,
        },

        bitrate: {
          type: Number,
          default: 0,
        },

        iceFailures: {
          type: Number,
          default: 0,
        },
      },
    },

    {
      _id: false,
    }
  );

/* =========================================
   MAIN SCHEMA
========================================= */

const consultationSessionSchema =
  new mongoose.Schema(
    {
      /* =================================
         RELATIONS
      ================================= */

      token: {
        type: mongoose.Schema.Types.ObjectId,

        ref: "Token",

        required: true,

        index: true,
      },

      doctor: {
        type: mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,

        index: true,
      },

      patient: {
        type: mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: true,

        index: true,
      },

      department: {
        type: mongoose.Schema.Types.ObjectId,

        ref: "Department",

        required: true,

        index: true,
      },

      /* =================================
         ROOM
      ================================= */

      roomId: {
        type: String,

        required: true,

        unique: true,

        index: true,
      },

      callId: {
        type: String,

        required: true,

        unique: true,

        index: true,
      },

      consultationType: {
        type: String,

        enum: [
          "LOCAL",

          "REMOTE",

          "HYBRID",
        ],

        default: "REMOTE",

        required: true,
      },

      /* =================================
         STATUS
      ================================= */

      status: {
        type: String,

        enum: [
          "CREATED",

          "WAITING_FOR_DOCTOR",

          "WAITING_FOR_PATIENT",

          "READY",

          "CONNECTING",

          "IN_PROGRESS",

          "RECONNECTING",

          "COMPLETED",

          "CANCELLED",

          "FAILED",

          "EXPIRED",

          "FORCE_ENDED",
        ],

        default: "CREATED",

        required: true,

        index: true,
      },

      /* =================================
         PARTICIPANTS
      ================================= */

      participants: {
        doctor: {
          type:
            participantSchema,

          default: () => ({}),
        },

        patient: {
          type:
            participantSchema,

          default: () => ({}),
        },
      },

      /* =================================
         SESSION TIMING
      ================================= */

      doctorReadyAt: {
        type: Date,
        default: null,
      },

      patientReadyAt: {
        type: Date,
        default: null,
      },

      startedAt: {
        type: Date,
        default: null,
      },

      endedAt: {
        type: Date,
        default: null,
      },

      reconnectDeadline: {
        type: Date,
        default: null,
      },

      expiresAt: {
        type: Date,

        default: null,

        index: true,
      },

      consultationDuration: {
        type: Number,
        default: 0,
      },

      /* =================================
         TERMINATION
      ================================= */

      terminationReason: {
        type: String,

        enum: [
          "CONSULTATION_FINISHED",

          "PATIENT_LEFT",

          "DOCTOR_LEFT",

          "NETWORK_TIMEOUT",

          "RECONNECT_TIMEOUT",

          "ADMIN_FORCE_END",

          "SYSTEM_FAILURE",

          "PATIENT_NO_SHOW",

          "DOCTOR_NO_SHOW",
        ],

        default: null,

        index: true,
      },

      endedBy: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        default: null,
      },

      forceEnded: {
        type: Boolean,
        default: false,
      },

      forceEndedBy: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        default: null,
      },

      /* =================================
         NETWORK METRICS
      ================================= */

      iceRestartCount: {
        type: Number,
        default: 0,
      },

      connectionFailures: {
        type: Number,
        default: 0,
      },

      networkDrops: {
        type: Number,
        default: 0,
      },

      avgRTT: {
        type: Number,
        default: 0,
      },

      avgPacketLoss: {
        type: Number,
        default: 0,
      },

      avgJitter: {
        type: Number,
        default: 0,
      },

      /* =================================
         FUTURE SUPPORT
      ================================= */

      recordingEnabled: {
        type: Boolean,
        default: false,
      },

      recordingUrl: {
        type: String,
        default: null,
      },

      prescriptionGenerated: {
        type: Boolean,
        default: false,
      },

      followupRequired: {
        type: Boolean,
        default: false,
      },

      emergencyFlag: {
        type: Boolean,
        default: false,
      },

      notes: {
        type: String,
        default: null,
      },
    },

    {
      timestamps: true,
    }
  );

/* =========================================
   INDEXES
========================================= */

consultationSessionSchema.index({
  token: 1,

  status: 1,
});

consultationSessionSchema.index({
  doctor: 1,

  status: 1,
});

consultationSessionSchema.index({
  patient: 1,

  status: 1,
});

consultationSessionSchema.index({
  status: 1,

  createdAt: -1,
});

consultationSessionSchema.index({
  reconnectDeadline: 1,

  status: 1,
});

/* =========================================
   EXPORT
========================================= */

export default mongoose.model(
  "ConsultationSession",
  consultationSessionSchema
);