import ConsultationSession from "../../models/consultationSession.model.js";
import { endConsultation } from "../../services/consultation/consultation.service.js";

/* =========================================
   GET CONSULTATION BY ROOM ID
   GET /api/consultation/:roomId
========================================= */

export const getConsultationByRoomId = async (
  req,
  res
) => {
  try {
    const { roomId } = req.params;

    const session =
      await ConsultationSession.findOne({
        roomId,
      })
        .populate(
          "doctor",
          "name email role"
        )
        .populate(
          "patient",
          "name email role"
        )
        .populate(
          "department",
          "name"
        )
        .populate(
          "token",
          "tokenNumber status consultationType"
        )
        .lean();

    if (!session) {
      return res.status(404).json({
        success: false,
        message:
          "Consultation session not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error(
      "Get consultation by roomId failed:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch consultation session",
    });
  }
};

/* =========================================
   GET ACTIVE CONSULTATION BY TOKEN ID
   GET /api/consultation/token/:tokenId
========================================= */

export const getConsultationByTokenId = async (req, res) => {
  try {
    const { tokenId } = req.params;

    const session =
      await ConsultationSession.findOne({
        token: tokenId,
      })
        .populate(
          "doctor",
          "name email role"
        )
        .populate(
          "patient",
          "name email role"
        )
        .populate(
          "department",
          "name"
        )
        .populate(
          "token",
          "tokenNumber status consultationType"
        )
        .sort({
          createdAt: -1,
        })
        .lean();

    if (!session) {
      return res.status(404).json({
        success: false,
        message:
          "No consultation found for this token",
      });
    }

    return res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error(
      "Get consultation by token failed:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch consultation session",
    });
  }
};

/* =========================================
   GET MY ACTIVE CONSULTATION
   GET /api/consultation/me/active
========================================= */

export const getMyActiveConsultation = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let query = {
      status: {
        $in: [
          "WAITING_FOR_DOCTOR",
          "WAITING_FOR_PATIENT",
          "READY",
          "CONNECTING",
          "IN_PROGRESS",
          "RECONNECTING",
        ],
      },
    };

    if (role === "DOCTOR") {
      query.doctor = userId;
    }

    if (role === "PATIENT") {
      query.patient = userId;
    }

    const session =
      await ConsultationSession.findOne(
        query
      )
        .populate(
          "doctor",
          "name email role"
        )
        .populate(
          "patient",
          "name email role"
        )
        .populate(
          "department",
          "name"
        )
        .populate(
          "token",
          "tokenNumber status consultationType"
        )
        .sort({
          createdAt: -1,
        })
        .lean();

    if (!session) {
      return res.status(200).json({
        success: true,
        data: null,
        message:
          "No active consultation found",
      });
    }

    return res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error(
      "Get my active consultation failed:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch active consultation",
    });
  }
};

/* =========================================
   FORCE END CONSULTATION
   PATCH /api/consultation/:roomId/force-end
========================================= */

export const forceEndConsultation = async (
  req,
  res
) => {
  try {
    const { roomId } = req.params;
    const userId = req.user.id;
    const role = req.user.role;

    if (
      !["ADMIN", "DOCTOR"].includes(role)
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Unauthorized to force end consultation",
      });
    }

    const session =
      await ConsultationSession.findOne({
        roomId,
      });

    if (!session) {
      return res.status(404).json({
        success: false,
        message:
          "Consultation session not found",
      });
    }

    const endedSession =
      await endConsultation({
        roomId,
        endedBy: userId,
        reason: "ADMIN_FORCE_END",
      });

    /**
     * Optional:
     * emit live socket event if needed
     */

    if (global.io) {
      global.io
        .to(roomId)
        .emit(
          "consultation:force-ended",
          {
            roomId,
            reason:
              "ADMIN_FORCE_END",
            status:
              endedSession.status,
          }
        );
    }

    return res.status(200).json({
      success: true,
      message:
        "Consultation force ended successfully",
      data: endedSession,
    });
  } catch (error) {
    console.error(
      "Force end consultation failed:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to force end consultation",
    });
  }
};

/* =========================================
   GET CONSULTATION STATUS
   GET /api/consultation/:roomId/status
========================================= */

export const getConsultationStatus = async (req, res) => {
  try {
    const { roomId } = req.params;

    const session =
      await ConsultationSession.findOne({
        roomId,
      })
        .select(
          `
        roomId
        callId
        status
        startedAt
        endedAt
        reconnectDeadline
        terminationReason
      `
        )
        .lean();

    if (!session) {
      return res.status(404).json({
        success: false,
        message:
          "Consultation session not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error(
      "Get consultation status failed:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch consultation status",
    });
  }
};

/* =========================================
   GET CONSULTATION JOIN READY DATA
   GET /api/consultation/:roomId/join
========================================= */

export const getConsultationJoinData = async (
  req,
  res
) => {
  try {
    const { roomId } = req.params;
    const userId = req.user.id;
    const role = req.user.role;

    const session =
      await ConsultationSession.findOne({
        roomId,
      })
        .populate(
          "doctor",
          "name email role"
        )
        .populate(
          "patient",
          "name email role"
        )
        .populate(
          "department",
          "name"
        )
        .populate(
          "token",
          "tokenNumber status consultationType"
        );

    if (!session) {
      return res.status(404).json({
        success: false,
        message:
          "Consultation session not found",
      });
    }

    /* =========================================
       STRICT ACCESS VALIDATION
    ========================================= */

    const isDoctor =
      String(session.doctor._id) ===
      String(userId);

    const isPatient =
      String(session.patient._id) ===
      String(userId);

    const isAdmin = role === "ADMIN";

    if (
      !isDoctor &&
      !isPatient &&
      !isAdmin
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Unauthorized to access consultation room",
      });
    }

    /* =========================================
       SAFE JOIN PAYLOAD ONLY
    ========================================= */

    return res.status(200).json({
      success: true,
      data: {
        roomId: session.roomId,
        callId: session.callId,
        status: session.status,

        doctor: {
          id: session.doctor._id,
          name: session.doctor.name,
        },

        patient: {
          id: session.patient._id,
          name: session.patient.name,
        },

        token: {
          id: session.token._id,
          tokenNumber:
            session.token.tokenNumber,
        },

        reconnectDeadline:
          session.reconnectDeadline ||
          null,

        startedAt:
          session.startedAt || null,
      },
    });
  } catch (error) {
    console.error(
      "Get consultation join data failed:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to fetch consultation join data",
    });
  }
};