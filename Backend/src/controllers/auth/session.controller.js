import Session from "../../models/auth/session.model.js"; 
import {revokeAllUserSessions,revokeUserSessionById} from "../../services/auth/session.service.js"
import userSecurityModel from "../../models/auth/userSecurity.model.js";
import SecurityEvent from "../../models/auth/securityEvent.model.js";
import Device from "../../models/auth/device.model.js";
import mongoose from "mongoose";
/**
 * GET all active sessions for logged-in patient
 */
export const getMyActiveSessions = async (req, res) => {
  try {
    const [sessions, security, devices] = await Promise.all([
      Session.find({
        user: req.user._id,
        isActive: true,
      })
        .sort({ lastSeenAt: -1 })
        .select("-__v"),

      userSecurityModel
        .findOne({ user: req.user._id })
        .select("twoStepEnabled"),

      //fetch all devices
      Device.find({ user: req.user._id }).select(
        "deviceId isTrusted trustExpiresAt"
      ),
    ]);

    //map session â†’ device
    const sessionsWithTrust = sessions.map((session) => {
      const device = devices.find(
        (d) => d.deviceId === session.deviceId
      );

      return {
        ...session.toObject(),
        isTrusted: device?.isTrusted || false,
        trustExpiresAt: device?.trustExpiresAt || null,
      };
    });

    return res.json({
      currentSessionId: req.sessionId || null,
      twoStepEnabled: security?.twoStepEnabled ?? false,
      sessions: sessionsWithTrust,
    });

  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch sessions" });
  }
};

/**
 * Logout a specific session (patient only)
 */
export const logoutSessionById = async (req, res) => {
  try {
    const { sessionId } = req.params;

    await revokeUserSessionById(sessionId, req.user._id);

    return res.json({ message: "Session logged out successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to logout session" });
  }
};

/**
 * Logout all sessions (patient only)
 */
export const logoutAllMySessions = async (req, res) => {
  try {

    await revokeAllUserSessions(req.user._id);

    return res.json({ message: "Logged out from all devices successfully" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to logout sessions" });
  }
};

/**
 * security Alerts
 */

export const getSecurityEvents = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
    }

    // Optional pagination
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50); // max 50
    const skip = (page - 1) * limit;

    const events = await SecurityEvent.find({
      user: userId,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(); // improves performance

    const total = await SecurityEvent.countDocuments({
      user: userId,
    });

    return res.status(200).json({
      success: true,
      page,
      total,
      totalPages: Math.ceil(total / limit),
      events,
    });

  } catch (error) {
    console.error("getSecurityEvents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch security events",
    });
  }
};

/**
 * Alerts Mark Read
 */
export const markSecurityEventAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    const event = await SecurityEvent.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Security event not found",
      });
    }

    if (!event.isRead) {
      event.isRead = true;
      await event.save();
    }

    return res.status(200).json({
      success: true,
      message: "Security event marked as read",
    });

  } catch (error) {
    console.error("markSecurityEventAsRead error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark security event as read",
    });
  }
};

/**
 * GET TRUSTED DEVICES
 */
export const getTrustedDevices = async (req, res) => {
  try {
    const {deviceId} = req?.cookies
    const trustedDevices = await Device.find({
      user: req.user._id,
      isTrusted: true,
      revoked: false,
      trustExpiresAt: { $gt: new Date() },
    })
      .select("deviceId isTrusted trustExpiresAt userAgent lastCountry lastIp lastUsedAt createdAt")
      .sort({ updatedAt: -1 })
      .select("-__v");

    return res.status(200).json({
      success: true,
      devices: trustedDevices,
      currentDeviceId: deviceId || null,
    });
  } catch (err) {
    console.error("getTrustedDevices error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch trusted devices",
    });
  }
};

/**
 * Trusted devices count
 */
export const getTrustedDeviceInfo = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    /*
      Trusted device limits
      PATIENT â†’ 3
      DOCTOR â†’ 2
      ADMIN â†’ 1
    */

    let maxTrustedDevices = 3;
    let durationLabel = "a limited time";

    if (role === "PATIENT") {
      maxTrustedDevices = 3;
      durationLabel = "30 days";
    } 
    else if (role === "DOCTOR") {
      maxTrustedDevices = 2;
      durationLabel = "24 hours";
    } 
    else if (role === "ADMIN") {
      maxTrustedDevices = 1;
      durationLabel = "12 hours";
    }

    const now = new Date();

    // Count only active trusted devices
    const activeTrustedDevices = await Device.countDocuments({
      user: userId,
      isTrusted: true,
      revoked: false,
      trustExpiresAt: { $gt: now },
    });

    return res.status(200).json({
      success: true,
      message: "Trusted device info fetched successfully",
      data: {
        activeTrustedDevices,
        maxTrustedDevices,
        durationLabel,
      },
    });
  } catch (error) {
    console.error("Get trusted device info error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to fetch trusted device info",
    });
  }
};

/**
 * Alerts Mark All Read
 */

export const markAllSecurityEventsAsRead = async (req, res) => {
  try {
    const result = await SecurityEvent.updateMany(
      { user: req.user.id, isRead: false },
      { $set: { isRead: true } }
    );

    return res.status(200).json({
      success: true,
      message: "All security events marked as read",
      modifiedCount: result.modifiedCount,
    });

  } catch (error) {
    console.error("markAllSecurityEventsAsRead error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark security events as read",
    });
  }
};