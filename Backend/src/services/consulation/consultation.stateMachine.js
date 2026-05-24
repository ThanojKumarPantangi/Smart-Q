/* =========================================
   CONSULTATION STATUS
========================================= */

const CONSULTATION_STATUS = Object.freeze({
  CREATED: "CREATED",

  WAITING_FOR_DOCTOR:
    "WAITING_FOR_DOCTOR",

  WAITING_FOR_PATIENT:
    "WAITING_FOR_PATIENT",

  READY: "READY",

  CONNECTING: "CONNECTING",

  IN_PROGRESS: "IN_PROGRESS",

  RECONNECTING: "RECONNECTING",

  COMPLETED: "COMPLETED",

  CANCELLED: "CANCELLED",

  FAILED: "FAILED",

  EXPIRED: "EXPIRED",

  FORCE_ENDED: "FORCE_ENDED",
});

/* =========================================
   TERMINAL STATES
========================================= */

const TERMINAL_STATES = Object.freeze([
  CONSULTATION_STATUS.COMPLETED,

  CONSULTATION_STATUS.CANCELLED,

  CONSULTATION_STATUS.FAILED,

  CONSULTATION_STATUS.EXPIRED,

  CONSULTATION_STATUS.FORCE_ENDED,
]);

/* =========================================
   ACTIVE STATES
========================================= */

const ACTIVE_STATES = Object.freeze([
  CONSULTATION_STATUS.WAITING_FOR_DOCTOR,

  CONSULTATION_STATUS.WAITING_FOR_PATIENT,

  CONSULTATION_STATUS.READY,

  CONSULTATION_STATUS.CONNECTING,

  CONSULTATION_STATUS.IN_PROGRESS,

  CONSULTATION_STATUS.RECONNECTING,
]);

/* =========================================
   STATE TRANSITIONS
========================================= */

const ALLOWED_TRANSITIONS = Object.freeze({
  /* =====================================
     CREATED
  ===================================== */

  [CONSULTATION_STATUS.CREATED]: [
    CONSULTATION_STATUS.WAITING_FOR_DOCTOR,

    CONSULTATION_STATUS.CANCELLED,

    CONSULTATION_STATUS.EXPIRED,
  ],

  /* =====================================
     WAITING_FOR_DOCTOR
  ===================================== */

  [CONSULTATION_STATUS.WAITING_FOR_DOCTOR]:
    [
      CONSULTATION_STATUS.WAITING_FOR_PATIENT,

      CONSULTATION_STATUS.CANCELLED,

      CONSULTATION_STATUS.EXPIRED,

      CONSULTATION_STATUS.FAILED,

      CONSULTATION_STATUS.FORCE_ENDED,
    ],

  /* =====================================
     WAITING_FOR_PATIENT
  ===================================== */

  [CONSULTATION_STATUS.WAITING_FOR_PATIENT]:
    [
      CONSULTATION_STATUS.READY,

      CONSULTATION_STATUS.CANCELLED,

      CONSULTATION_STATUS.EXPIRED,

      CONSULTATION_STATUS.FAILED,

      CONSULTATION_STATUS.FORCE_ENDED,
    ],

  /* =====================================
     READY
  ===================================== */

  [CONSULTATION_STATUS.READY]: [
    CONSULTATION_STATUS.CONNECTING,

    CONSULTATION_STATUS.CANCELLED,

    CONSULTATION_STATUS.FAILED,

    CONSULTATION_STATUS.EXPIRED,

    CONSULTATION_STATUS.FORCE_ENDED,
  ],

  /* =====================================
     CONNECTING
  ===================================== */

  [CONSULTATION_STATUS.CONNECTING]:
    [
      CONSULTATION_STATUS.IN_PROGRESS,

      CONSULTATION_STATUS.RECONNECTING,

      CONSULTATION_STATUS.FAILED,

      CONSULTATION_STATUS.EXPIRED,

      CONSULTATION_STATUS.FORCE_ENDED,
    ],

  /* =====================================
     IN_PROGRESS
  ===================================== */

  [CONSULTATION_STATUS.IN_PROGRESS]:
    [
      CONSULTATION_STATUS.RECONNECTING,

      CONSULTATION_STATUS.COMPLETED,

      CONSULTATION_STATUS.FAILED,

      CONSULTATION_STATUS.FORCE_ENDED,
    ],

  /* =====================================
     RECONNECTING
  ===================================== */

  [CONSULTATION_STATUS.RECONNECTING]:
    [
      CONSULTATION_STATUS.IN_PROGRESS,

      CONSULTATION_STATUS.FAILED,

      CONSULTATION_STATUS.EXPIRED,

      CONSULTATION_STATUS.FORCE_ENDED,

      CONSULTATION_STATUS.COMPLETED,
    ],

  /* =====================================
     TERMINAL STATES
  ===================================== */

  [CONSULTATION_STATUS.COMPLETED]:
    [],

  [CONSULTATION_STATUS.CANCELLED]:
    [],

  [CONSULTATION_STATUS.FAILED]:
    [],

  [CONSULTATION_STATUS.EXPIRED]:
    [],

  [CONSULTATION_STATUS.FORCE_ENDED]:
    [],
});

/* =========================================
   VALIDATE TRANSITION
========================================= */

export const canTransition = (
  currentStatus,
  nextStatus
) => {
  if (!currentStatus || !nextStatus) {
    return false;
  }

  const allowedTransitions =
    ALLOWED_TRANSITIONS[
      currentStatus
    ] || [];

  return allowedTransitions.includes(
    nextStatus
  );
};

/* =========================================
   ASSERT VALID TRANSITION
========================================= */

export const assertValidTransition = (
  currentStatus,
  nextStatus
) => {
  const valid = canTransition(
    currentStatus,
    nextStatus
  );

  if (!valid) {
    throw new Error(
      `Invalid consultation transition: ${currentStatus} -> ${nextStatus}`
    );
  }

  return true;
};

/* =========================================
   TERMINAL CHECK
========================================= */

export const isTerminalState = (
  status
) => {
  return TERMINAL_STATES.includes(
    status
  );
};

/* =========================================
   ACTIVE CHECK
========================================= */

export const isActiveState = (
  status
) => {
  return ACTIVE_STATES.includes(
    status
  );
};

/* =========================================
   RECONNECTABLE CHECK
========================================= */

export const isReconnectableState =
  (status) => {
    return [
      CONSULTATION_STATUS.CONNECTING,

      CONSULTATION_STATUS.IN_PROGRESS,

      CONSULTATION_STATUS.RECONNECTING,
    ].includes(status);
  };

/* =========================================
   WAITING CHECK
========================================= */

export const isWaitingState = (
  status
) => {
  return [
    CONSULTATION_STATUS.WAITING_FOR_DOCTOR,

    CONSULTATION_STATUS.WAITING_FOR_PATIENT,

    CONSULTATION_STATUS.READY,
  ].includes(status);
};

/* =========================================
   EXPORTS
========================================= */

export {
  CONSULTATION_STATUS,

  TERMINAL_STATES,

  ACTIVE_STATES,

  ALLOWED_TRANSITIONS,
};