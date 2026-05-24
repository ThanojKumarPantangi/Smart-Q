import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import cookie from "cookie";

import Message from "../models/message.model.js";
import Session from "../models/session.model.js";

import {
  addSocketToSession,
  removeSocketFromSession,
} from "./sessionSocketMap.js";

import { registerConsultationSocket } from "./consultation.socket.js";
import { registerWebRTCSocket } from "./webrtc.socket.js";

let io;

/* =========================================
   INIT SOCKET
========================================= */

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL,
      credentials: true,
    },
  });

  /* =========================================
     SOCKET AUTH MIDDLEWARE
  ========================================= */

  io.use(async (socket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie;

      if (!rawCookie) {
        return next(new Error("Authentication error"));
      }

      const parsed = cookie.parse(rawCookie);
      const token = parsed.accessToken;

      if (!token) {
        return next(new Error("No access token"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET
      );

      if (!decoded?.id || !decoded?.sessionId) {
        return next(new Error("Invalid token payload"));
      }

      const session = await Session.findById(
        decoded.sessionId
      );

      if (!session || !session.isActive) {
        return next(new Error("Session expired"));
      }

      socket.user = {
        id: decoded.id,
        role: decoded.role,
        sessionId: decoded.sessionId,
      };

      socket.currentDepartment = null;
      socket.consultationRoom = null;

      next();
    } catch (error) {
      next(new Error("Invalid token"));
    }
  });

  /* =========================================
     CONNECTION HANDLER
  ========================================= */

  io.on("connection", async (socket) => {
    const {
      id: userId,
      role,
      sessionId,
    } = socket.user;

    addSocketToSession(
      sessionId,
      socket.id
    );

    console.log(
      `Client connected ${socket.id} (user ${userId})`
    );

    /* =========================================
       PRIVATE USER ROOM
    ========================================= */

    socket.join(`user:${userId}`);

    /* =========================================
       ADMIN MONITOR ROOM
    ========================================= */

    if (role === "ADMIN") {
      socket.join("admin-monitor");

      console.log(
        `Admin ${userId} joined admin-monitor`
      );
    }

    /* =========================================
       DEPARTMENT ROOM JOIN
    ========================================= */

    socket.on(
      "join-department",
      async (departmentId) => {
        if (!departmentId || role === "ADMIN") {
          return;
        }

        if (
          socket.currentDepartment &&
          socket.currentDepartment !== departmentId
        ) {
          socket.leave(socket.currentDepartment);
        }

        if (!socket.rooms.has(departmentId)) {
          socket.join(departmentId);
          socket.currentDepartment = departmentId;

          console.log(
            `Socket ${socket.id} joined department ${departmentId}`
          );
        }

        try {
          const undelivered =
            await Message.find({
              toUser: userId,
              deliveredAt: null,
              "metadata.departmentId": departmentId,
            }).sort({
              createdAt: 1,
            });

          if (undelivered.length > 0) {
            socket.emit(
              "messages:missed",
              undelivered
            );

            await Message.updateMany(
              {
                _id: {
                  $in: undelivered.map(
                    (m) => m._id
                  ),
                },
              },
              {
                $set: {
                  deliveredAt: new Date(),
                },
              }
            );
          }
        } catch (error) {
          console.error(
            "Replay missed messages failed:",
            error.message
          );
        }
      }
    );

    /* =========================================
       DEPARTMENT ROOM LEAVE
    ========================================= */

    socket.on(
      "leave-department",
      (departmentId) => {
        if (!departmentId || role === "ADMIN") {
          return;
        }

        socket.leave(departmentId);

        if (
          socket.currentDepartment === departmentId
        ) {
          socket.currentDepartment = null;
        }

        console.log(
          `Socket ${socket.id} left department ${departmentId}`
        );
      }
    );

    /* =========================================
       MESSAGE READ ACK
    ========================================= */

    socket.on(
      "messages:read",
      async (messageIds = []) => {
        if (
          !Array.isArray(messageIds) ||
          messageIds.length === 0
        ) {
          return;
        }

        try {
          await Message.updateMany(
            {
              _id: { $in: messageIds },
              toUser: userId,
              readAt: null,
            },
            {
              $set: {
                readAt: new Date(),
              },
            }
          );
        } catch (error) {
          console.error(
            "Mark message read failed:",
            error.message
          );
        }
      }
    );

    /* =========================================
       REGISTER MODULE SOCKETS
    ========================================= */

    registerConsultationSocket(io, socket);

    registerWebRTCSocket(io, socket);

    /* =========================================
       DISCONNECT CLEANUP
    ========================================= */

    socket.on("disconnect", () => {
      console.log(
        `Client disconnected ${socket.id}`
      );

      removeSocketFromSession(
        sessionId,
        socket.id
      );

      if (socket.currentDepartment) {
        socket.leave(
          socket.currentDepartment
        );
      }
    });
  });

  return io;
};

/* =========================================
   GET IO INSTANCE
========================================= */

export const getIO = () => {
  if (!io) {
    throw new Error(
      "Socket.io not initialized"
    );
  }

  return io;
};