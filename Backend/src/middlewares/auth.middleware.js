import jwt from "jsonwebtoken";
import User from "../models/user/user.model.js";
import Session from "../models/auth/session.model.js";
import { validateSession } from "../services/auth/session.service.js";

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        message: "Access token missing",
        code: "TOKEN_EXPIRED",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return res.status(401).json({
          message: "Access token expired",
          code: "TOKEN_EXPIRED",
        });
      }

      return res.status(403).json({
        message: "Invalid token",
        code: "INVALID_TOKEN",
      });
    }

    if (!decoded?.id || !decoded?.sessionId) {
      return res.status(403).json({
        message: "Invalid token payload",
        code: "INVALID_TOKEN",
      });
    }

    let session;
    let user;

    try {
      [session, user] = await Promise.all([
        validateSession(decoded.sessionId, decoded.id),
        User.findById(decoded.id).select("-password").lean(),
      ]);
    } catch {
      return res.status(401).json({
        message: "Session expired",
        code: "SESSION_EXPIRED",
      });
    }

    if (!session || !session.isActive) {
      return res.status(401).json({
        message: "Session expired",
        code: "SESSION_EXPIRED",
      });
    }

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Unauthorized",
        code: "USER_INACTIVE",
      });
    }

    // Update session activity (non-blocking)
    if (!session.lastSeenAt || Date.now() - new Date(session.lastSeenAt).getTime() > 5 * 60 * 1000) {
      Session.updateOne(
        { _id: session._id },
        { lastSeenAt: new Date() }
      ).catch(() => {});
    }

    user.id = user._id.toString();
    req.user = user;
    req.sessionId = decoded.sessionId;

    next();

  } catch {
    return res.status(500).json({
      message: "Authentication failed",
      code: "AUTH_ERROR",
    });
  }
};

export default authMiddleware;