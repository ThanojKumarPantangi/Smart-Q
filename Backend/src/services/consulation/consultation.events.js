import ConsultationEventLog from "../../models/consultationEventLog.model.js";

/* =========================================
   CONSULTATION EVENT TYPES
========================================= */

export const CONSULTATION_EVENTS = {
  SESSION_CREATED: "SESSION_CREATED",

  DOCTOR_JOINED: "DOCTOR_JOINED",

  PATIENT_JOINED: "PATIENT_JOINED",

  CONSULTATION_STARTED: "CONSULTATION_STARTED",

  RECONNECT_STARTED: "RECONNECT_STARTED",

  RECONNECTED: "RECONNECTED",

  NETWORK_DROPPED: "NETWORK_DROPPED",

  CONSULTATION_COMPLETED: "CONSULTATION_COMPLETED",

  CONSULTATION_CANCELLED: "CONSULTATION_CANCELLED",

  CONSULTATION_FAILED: "CONSULTATION_FAILED",

  FORCE_ENDED: "FORCE_ENDED",

  TOKEN_SKIPPED: "TOKEN_SKIPPED",

  TOKEN_COMPLETED: "TOKEN_COMPLETED",

  DOCTOR_LEFT: "DOCTOR_LEFT",

  PATIENT_LEFT: "PATIENT_LEFT",

  ADMIN_FORCE_END: "ADMIN_FORCE_END",
};

/* =========================================
   SAFE EVENT LOGGER
   (must never break main flow)
========================================= */

export const logConsultationEvent = async ({
  sessionId,
  eventType,
  actor = null,
  actorType = "SYSTEM",
  metadata = {},
}) => {
  try {
    const event = await ConsultationEventLog.create({
      sessionId,
      eventType,
      actor,
      actorType,
      metadata,
      timestamp: new Date(),
    });

    return event;
  } catch (error) {
    console.error(
      "Consultation event log failed:",
      error.message
    );

    /**
     * Very important:
     * Logging failure should NEVER break
     * actual consultation flow.
     */

    return null;
  }
};