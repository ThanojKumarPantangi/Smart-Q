import { Server } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import IORedis from "ioredis";
import jwt from "jsonwebtoken";
import cookie from "cookie";

import Session from "../models/auth/session.model.js";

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

  if (process.env.REDIS_URL) {
    try {
      const pubClient = new IORedis(process.env.REDIS_URL);
      const subClient = pubClient.duplicate();
      pubClient.on("error", (err) =>
        console.error("Socket.IO Redis pub error:", err.message)
      );
      subClient.on("error", (err) =>
        console.error("Socket.IO Redis sub error:", err.message)
      );
      io.adapter(createAdapter(pubClient, subClient));
      console.log("Socket.IO Redis adapter enabled");
    } catch (err) {
      console.error("Failed to initialize Socket.IO Redis adapter:", err.message);
    }
  }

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

    console.log(
      `Client connected ${socket.id} (user ${userId})`
    );

    /* =========================================
       PRIVATE USER & SESSION ROOMS
    ========================================= */

    socket.join(`user:${userId}`);
    socket.join(`session:${sessionId}`);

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
      (departmentId) => {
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
       DISCONNECT CLEANUP
    ========================================= */

    socket.on("disconnect", () => {
      console.log(
        `Client disconnected ${socket.id}`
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