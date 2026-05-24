import crypto from "crypto";

import ConsultationSession from "../../models/consultationSession.model.js";
import Token from "../../models/token.model.js";

import {
  CONSULTATION_STATUS,
  assertValidTransition,
  isTerminalState,
  isReconnectableState,
} from "./consultation.stateMachine.js";

import {
  CONSULTATION_EVENTS,
  logConsultationEvent,
} from "./consultation.events.js";

/* =========================================
   CONSTANTS
========================================= */

const RECONNECT_TIMEOUT_MS =
  30 * 1000;

/* =========================================
   HELPERS
========================================= */

const generateRoomId = () => {
  return `room_${crypto.randomUUID()}`;
};

const generateCallId = () => {
  return `call_${crypto.randomUUID()}`;
};

const calculateDurationInSeconds = (
  start,
  end
) => {
  if (!start || !end) return 0;

  return Math.floor(
    (new Date(end) - new Date(start)) /
      1000
  );
};

const getParticipantKey = (
  role
) => {
  if (role === "DOCTOR")
    return "doctor";

  if (role === "PATIENT")
    return "patient";

  throw new Error(
    "Invalid participant role"
  );
};

const validateParticipantOwnership =
  (
    session,
    role,
    userId
  ) => {
    if (
      role === "DOCTOR" &&
      String(session.doctor) !==
        String(userId)
    ) {
      throw new Error(
        "Unauthorized doctor"
      );
    }

    if (
      role === "PATIENT" &&
      String(session.patient) !==
        String(userId)
    ) {
      throw new Error(
        "Unauthorized patient"
      );
    }
  };

/* =========================================
   CREATE CONSULTATION SESSION
========================================= */

export const createConsultationSession =
  async ({ tokenId }) => {
    const token =
      await Token.findById(tokenId)
        .populate("patient")
        .populate(
          "assignedDoctor"
        )
        .populate("department");

    if (!token) {
      throw new Error(
        "Token not found"
      );
    }

    if (
      token.consultationType !==
      "REMOTE"
    ) {
      throw new Error(
        "Remote consultation required"
      );
    }

    if (
      !token.assignedDoctor
    ) {
      throw new Error(
        "Doctor not assigned"
      );
    }

    if (
      token.status !== "CALLED"
    ) {
      throw new Error(
        "Token must be CALLED before consultation"
      );
    }

    const existingSession =
      await ConsultationSession.findOne(
        {
          token: token._id,

          status: {
            $nin: [
              CONSULTATION_STATUS.COMPLETED,

              CONSULTATION_STATUS.CANCELLED,

              CONSULTATION_STATUS.FAILED,

              CONSULTATION_STATUS.EXPIRED,

              CONSULTATION_STATUS.FORCE_ENDED,
            ],
          },
        }
      );

    if (existingSession) {
      return existingSession;
    }

    const session =
      await ConsultationSession.create(
        {
          token: token._id,

          doctor:
            token.assignedDoctor
              ._id,

          patient:
            token.patient._id,

          department:
            token.department._id,

          roomId:
            generateRoomId(),

          callId:
            generateCallId(),

          consultationType:
            "REMOTE",

          status:
            CONSULTATION_STATUS.WAITING_FOR_DOCTOR,

          expiresAt: new Date(
            Date.now() +
              30 * 60 * 1000
          ),
        }
      );

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.SESSION_CREATED,

      actor:
        token.assignedDoctor
          ._id,

      actorType: "DOCTOR",

      metadata: {
        roomId:
          session.roomId,

        callId:
          session.callId,

        tokenId:
          token._id,
      },
    });

    return session;
  };

/* =========================================
   VALIDATE DUPLICATE JOIN
========================================= */

export const validateDuplicateJoin =
  async ({
    roomId,
    userId,
    role,
    socketId,
  }) => {
    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      throw new Error(
        "Consultation session not found"
      );
    }

    if (
      isTerminalState(
        session.status
      )
    ) {
      throw new Error(
        "Consultation already ended"
      );
    }

    validateParticipantOwnership(
      session,
      role,
      userId
    );

    const participantKey =
      getParticipantKey(
        role
      );

    const participant =
      session.participants[
        participantKey
      ];

    const existingSocketId =
      participant.socketId;

    if (
      existingSocketId &&
      existingSocketId !==
        socketId
    ) {
      throw new Error(
        `${role} already connected from another device/tab`
      );
    }

    return session;
  };

/* =========================================
   DOCTOR JOIN SESSION
========================================= */

export const doctorJoinSession =
  async ({
    roomId,
    doctorId,
    socketId,
  }) => {
    await validateDuplicateJoin({
      roomId,

      userId: doctorId,

      role: "DOCTOR",

      socketId,
    });

    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      throw new Error(
        "Consultation session not found"
      );
    }

    assertValidTransition(
      session.status,
      CONSULTATION_STATUS.WAITING_FOR_PATIENT
    );

    const now = new Date();

    session.status =
      CONSULTATION_STATUS.WAITING_FOR_PATIENT;

    session.doctorReadyAt =
      now;

    session.participants.doctor.joinedAt =
      now;

    session.participants.doctor.lastSeenAt =
      now;

    session.participants.doctor.socketId =
      socketId;

    session.participants.doctor.connectionState =
      "JOINED";

    await session.save();

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.DOCTOR_JOINED,

      actor: doctorId,

      actorType: "DOCTOR",

      metadata: {
        roomId,
        socketId,
      },
    });

    return session;
  };

/* =========================================
   PATIENT JOIN SESSION
========================================= */

export const patientJoinSession =
  async ({
    roomId,
    patientId,
    socketId,
  }) => {
    await validateDuplicateJoin({
      roomId,

      userId: patientId,

      role: "PATIENT",

      socketId,
    });

    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      throw new Error(
        "Consultation session not found"
      );
    }

    assertValidTransition(
      session.status,
      CONSULTATION_STATUS.READY
    );

    const now = new Date();

    session.status =
      CONSULTATION_STATUS.READY;

    session.patientReadyAt =
      now;

    session.participants.patient.joinedAt =
      now;

    session.participants.patient.lastSeenAt =
      now;

    session.participants.patient.socketId =
      socketId;

    session.participants.patient.connectionState =
      "JOINED";

    await session.save();

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.PATIENT_JOINED,

      actor: patientId,

      actorType:
        "PATIENT",

      metadata: {
        roomId,
        socketId,
      },
    });

    return session;
  };

/* =========================================
   START CONNECTION NEGOTIATION
========================================= */

export const startConnecting =
  async ({
    roomId,
  }) => {
    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      throw new Error(
        "Consultation session not found"
      );
    }

    assertValidTransition(
      session.status,
      CONSULTATION_STATUS.CONNECTING
    );

    session.status =
      CONSULTATION_STATUS.CONNECTING;

    session.participants.doctor.connectionState =
      "CONNECTING";

    session.participants.patient.connectionState =
      "CONNECTING";

    await session.save();

    return session;
  };

/* =========================================
   START CONSULTATION
========================================= */

export const startConsultation =
  async ({
    roomId,
  }) => {
    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      throw new Error(
        "Consultation session not found"
      );
    }

    assertValidTransition(
      session.status,
      CONSULTATION_STATUS.IN_PROGRESS
    );

    const now = new Date();

    session.status =
      CONSULTATION_STATUS.IN_PROGRESS;

    if (!session.startedAt) {
      session.startedAt =
        now;
    }

    session.reconnectDeadline =
      null;

    session.participants.doctor.connectionState =
      "CONNECTED";

    session.participants.patient.connectionState =
      "CONNECTED";

    session.participants.doctor.lastSeenAt =
      now;

    session.participants.patient.lastSeenAt =
      now;

    await session.save();

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.CONSULTATION_STARTED,

      actorType: "SYSTEM",

      metadata: {
        roomId,

        startedAt:
          session.startedAt,
      },
    });

    return session;
  };

/* =========================================
   HANDLE PARTICIPANT DISCONNECT
========================================= */

export const handleParticipantDisconnect =
  async ({
    roomId,
    userId,
    role,
  }) => {
    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      return null;
    }

    if (
      isTerminalState(
        session.status
      )
    ) {
      return session;
    }

    validateParticipantOwnership(
      session,
      role,
      userId
    );

    if (
      !isReconnectableState(
        session.status
      )
    ) {
      return session;
    }

    const participantKey =
      getParticipantKey(
        role
      );

    const now = new Date();

    session.status =
      CONSULTATION_STATUS.RECONNECTING;

    session.reconnectDeadline =
      new Date(
        Date.now() +
          RECONNECT_TIMEOUT_MS
      );

    session.networkDrops += 1;

    session.participants[
      participantKey
    ].leftAt = now;

    session.participants[
      participantKey
    ].lastSeenAt = now;

    session.participants[
      participantKey
    ].socketId = null;

    session.participants[
      participantKey
    ].connectionState =
      "RECONNECTING";

    session.participants[
      participantKey
    ].reconnectCount += 1;

    await session.save();

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.RECONNECT_STARTED,

      actor: userId,

      actorType: role,

      metadata: {
        roomId,

        reconnectDeadline:
          session.reconnectDeadline,
      },
    });

    return session;
  };

/* =========================================
   RESUME CONSULTATION
========================================= */

export const resumeConsultation =
  async ({
    roomId,
    userId,
    role,
    socketId,
  }) => {
    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      throw new Error(
        "Consultation session not found"
      );
    }

    if (
      session.status !==
      CONSULTATION_STATUS.RECONNECTING
    ) {
      throw new Error(
        "Consultation not reconnecting"
      );
    }

    if (
      session.reconnectDeadline &&
      new Date() >
        session.reconnectDeadline
    ) {
      throw new Error(
        "Reconnect deadline expired"
      );
    }

    validateParticipantOwnership(
      session,
      role,
      userId
    );

    const participantKey =
      getParticipantKey(
        role
      );

    const now = new Date();

    session.participants[
      participantKey
    ].socketId = socketId;

    session.participants[
      participantKey
    ].lastSeenAt = now;

    session.participants[
      participantKey
    ].connectionState =
      "CONNECTED";

    const bothConnected =
      session.participants
        .doctor
        .connectionState ===
        "CONNECTED" &&
      session.participants
        .patient
        .connectionState ===
        "CONNECTED";

    if (bothConnected) {
      assertValidTransition(
        session.status,
        CONSULTATION_STATUS.IN_PROGRESS
      );

      session.status =
        CONSULTATION_STATUS.IN_PROGRESS;

      session.reconnectDeadline =
        null;
    }

    await session.save();

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.RECONNECTED,

      actor: userId,

      actorType: role,

      metadata: {
        roomId,
        socketId,
      },
    });

    return session;
  };

/* =========================================
   COMPLETE CONSULTATION
========================================= */

export const completeConsultation =
  async ({
    roomId,
    endedBy,
    reason =
      "CONSULTATION_FINISHED",
  }) => {
    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      throw new Error(
        "Consultation session not found"
      );
    }

    if (
      isTerminalState(
        session.status
      )
    ) {
      return session;
    }

    assertValidTransition(
      session.status,
      CONSULTATION_STATUS.COMPLETED
    );

    const now = new Date();

    session.status =
      CONSULTATION_STATUS.COMPLETED;

    session.terminationReason =
      reason;

    session.endedBy =
      endedBy;

    session.endedAt = now;

    session.consultationDuration =
      calculateDurationInSeconds(
        session.startedAt,
        now
      );

    session.participants.doctor.connectionState =
      "LEFT";

    session.participants.patient.connectionState =
      "LEFT";

    session.participants.doctor.leftAt =
      now;

    session.participants.patient.leftAt =
      now;

    await session.save();

    await Token.findByIdAndUpdate(
      session.token,
      {
        status:
          "COMPLETED",

        completedAt: now,
      }
    );

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.CONSULTATION_COMPLETED,

      actor: endedBy,

      actorType: "SYSTEM",

      metadata: {
        roomId,

        reason,

        duration:
          session.consultationDuration,
      },
    });

    return session;
  };

/* =========================================
   FORCE END CONSULTATION
========================================= */

export const forceEndConsultation =
  async ({
    roomId,
    endedBy,
    reason =
      "ADMIN_FORCE_END",
  }) => {
    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      throw new Error(
        "Consultation session not found"
      );
    }

    if (
      isTerminalState(
        session.status
      )
    ) {
      return session;
    }

    const now = new Date();

    session.status =
      CONSULTATION_STATUS.FORCE_ENDED;

    session.forceEnded =
      true;

    session.forceEndedBy =
      endedBy;

    session.terminationReason =
      reason;

    session.endedAt = now;

    session.participants.doctor.connectionState =
      "LEFT";

    session.participants.patient.connectionState =
      "LEFT";

    await session.save();

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.FORCE_ENDED,

      actor: endedBy,

      actorType: "ADMIN",

      metadata: {
        roomId,
        reason,
      },
    });

    return session;
  };

/* =========================================
   FORCE EXPIRE RECONNECT
========================================= */

export const forceExpireReconnect =
  async ({
    roomId,
  }) => {
    const session =
      await ConsultationSession.findOne(
        {
          roomId,
        }
      );

    if (!session) {
      return null;
    }

    if (
      session.status !==
      CONSULTATION_STATUS.RECONNECTING
    ) {
      return session;
    }

    if (
      !session.reconnectDeadline
    ) {
      return session;
    }

    if (
      new Date() <
      session.reconnectDeadline
    ) {
      return session;
    }

    session.status =
      CONSULTATION_STATUS.FAILED;

    session.terminationReason =
      "RECONNECT_TIMEOUT";

    session.endedAt =
      new Date();

    await session.save();

    await Token.findByIdAndUpdate(
      session.token,
      {
        status: "SKIPPED",
      }
    );

    await logConsultationEvent({
      sessionId: session._id,

      eventType:
        CONSULTATION_EVENTS.CONSULTATION_FAILED,

      actorType: "SYSTEM",

      metadata: {
        roomId,
        reason:
          "RECONNECT_TIMEOUT",
      },
    });

    return session;
  };