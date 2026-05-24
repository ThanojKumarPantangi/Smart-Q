import {
  createConsultationSession,
  doctorJoinSession,
  patientJoinSession,
  startConnecting,
  startConsultation,
  completeConsultation,
  forceEndConsultation,
  handleParticipantDisconnect,
  resumeConsultation,
} from "../services/consulation/consultation.service.js";

/* =========================================
   REGISTER CONSULTATION SOCKET
========================================= */

export const registerConsultationSocket =
  (io, socket) => {
    const userId =
      socket.user.id;

    const userRole =
      socket.user.role;

    /* =====================================
       CREATE SESSION
    ===================================== */

    socket.on(
      "consultation:create-session",

      async (
        { tokenId },
        callback
      ) => {
        try {
          if (
            ![
              "DOCTOR",
              "ADMIN",
            ].includes(
              userRole
            )
          ) {
            throw new Error(
              "Unauthorized to create consultation session"
            );
          }

          const session =
            await createConsultationSession(
              {
                tokenId,
              }
            );

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       DOCTOR JOIN
    ===================================== */

    socket.on(
      "consultation:doctor-join",

      async (
        { roomId },
        callback
      ) => {
        try {
          if (
            userRole !==
            "DOCTOR"
          ) {
            throw new Error(
              "Only doctor can join as doctor"
            );
          }

          const session =
            await doctorJoinSession(
              {
                roomId,

                doctorId:
                  userId,

                socketId:
                  socket.id,
              }
            );

          socket.join(
            roomId
          );

          socket.consultationRoom =
            roomId;

          socket.emit(
            "consultation:doctor-joined",
            {
              roomId,

              callId:
                session.callId,

              status:
                session.status,
            }
          );

          socket
            .to(roomId)
            .emit(
              "consultation:doctor-ready",
              {
                roomId,

                status:
                  session.status,
              }
            );

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       PATIENT JOIN
    ===================================== */

    socket.on(
      "consultation:patient-join",

      async (
        { roomId },
        callback
      ) => {
        try {
          if (
            userRole !==
            "PATIENT"
          ) {
            throw new Error(
              "Only patient can join as patient"
            );
          }

          const session =
            await patientJoinSession(
              {
                roomId,

                patientId:
                  userId,

                socketId:
                  socket.id,
              }
            );

          socket.join(
            roomId
          );

          socket.consultationRoom =
            roomId;

          socket.emit(
            "consultation:patient-joined",
            {
              roomId,

              callId:
                session.callId,

              status:
                session.status,
            }
          );

          socket
            .to(roomId)
            .emit(
              "consultation:patient-ready",
              {
                roomId,

                status:
                  session.status,
              }
            );

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       START CONNECTING
    ===================================== */

    socket.on(
      "consultation:start-connecting",

      async (
        { roomId },
        callback
      ) => {
        try {
          const session =
            await startConnecting(
              {
                roomId,
              }
            );

          io.to(roomId).emit(
            "consultation:connecting",
            {
              roomId,

              status:
                session.status,
            }
          );

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       CONSULTATION STARTED
    ===================================== */

    socket.on(
      "consultation:start",

      async (
        { roomId },
        callback
      ) => {
        try {
          const session =
            await startConsultation(
              {
                roomId,
              }
            );

          io.to(roomId).emit(
            "consultation:started",
            {
              roomId,

              status:
                session.status,

              startedAt:
                session.startedAt,
            }
          );

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       PARTICIPANT DISCONNECT
    ===================================== */

    socket.on(
      "consultation:participant-disconnected",

      async (
        { roomId },
        callback
      ) => {
        try {
          const session =
            await handleParticipantDisconnect(
              {
                roomId,

                userId,

                role:
                  userRole,
              }
            );

          if (
            !session
          ) {
            return callback?.({
              success: false,

              message:
                "Session not found",
            });
          }

          io.to(roomId).emit(
            "consultation:reconnecting",
            {
              roomId,

              status:
                session.status,

              reconnectDeadline:
                session.reconnectDeadline,
            }
          );

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       RESUME CONSULTATION
    ===================================== */

    socket.on(
      "consultation:resume",

      async (
        { roomId },
        callback
      ) => {
        try {
          const session =
            await resumeConsultation(
              {
                roomId,

                userId,

                role:
                  userRole,

                socketId:
                  socket.id,
              }
            );

          socket.join(
            roomId
          );

          socket.consultationRoom =
            roomId;

          io.to(roomId).emit(
            "consultation:resumed",
            {
              roomId,

              status:
                session.status,
            }
          );

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       COMPLETE CONSULTATION
    ===================================== */

    socket.on(
      "consultation:end",

      async (
        {
          roomId,

          reason =
            "CONSULTATION_FINISHED",
        },

        callback
      ) => {
        try {
          const session =
            await completeConsultation(
              {
                roomId,

                endedBy:
                  userId,

                reason,
              }
            );

          io.to(roomId).emit(
            "consultation:ended",
            {
              roomId,

              status:
                session.status,

              reason:
                session.terminationReason,
            }
          );

          socket.leave(
            roomId
          );

          socket.consultationRoom =
            null;

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       FORCE END
    ===================================== */

    socket.on(
      "consultation:force-end",

      async (
        {
          roomId,

          reason =
            "ADMIN_FORCE_END",
        },

        callback
      ) => {
        try {
          if (
            ![
              "ADMIN",
              "DOCTOR",
            ].includes(
              userRole
            )
          ) {
            throw new Error(
              "Unauthorized to force end consultation"
            );
          }

          const session =
            await forceEndConsultation(
              {
                roomId,

                endedBy:
                  userId,

                reason,
              }
            );

          io.to(roomId).emit(
            "consultation:force-ended",
            {
              roomId,

              status:
                session.status,

              reason:
                session.terminationReason,
            }
          );

          callback?.({
            success: true,

            data: session,
          });
        } catch (error) {
          callback?.({
            success: false,

            message:
              error.message,
          });
        }
      }
    );

    /* =====================================
       HEARTBEAT
    ===================================== */

    socket.on(
      "consultation:heartbeat",

      async ({
        roomId,
      }) => {
        try {
          if (
            !roomId
          ) {
            return;
          }

          const participantKey =
            userRole ===
            "DOCTOR"
              ? "doctor"
              : "patient";

          await ConsultationSession.findOneAndUpdate(
            {
              roomId,
            },

            {
              $set: {
                [`participants.${participantKey}.lastSeenAt`]:
                  new Date(),
              },
            }
          );
        } catch (error) {
          console.log(
            "Heartbeat update failed:",
            error.message
          );
        }
      }
    );

    /* =====================================
       SOCKET DISCONNECT
    ===================================== */

    socket.on(
      "disconnect",

      async () => {
        try {
          const roomId =
            socket.consultationRoom;

          if (
            !roomId
          ) {
            return;
          }

          const session =
            await handleParticipantDisconnect(
              {
                roomId,

                userId,

                role:
                  userRole,
              }
            );

          if (
            !session
          ) {
            return;
          }

          socket
            .to(roomId)
            .emit(
              "consultation:reconnecting",
              {
                roomId,

                status:
                  session.status,

                reconnectDeadline:
                  session.reconnectDeadline,
              }
            );

          socket
            .to(roomId)
            .emit(
              "webrtc:user-left",
              {
                socketId:
                  socket.id,
              }
            );

          socket.consultationRoom =
            null;

          console.log(
            `Socket disconnected from consultation room: ${roomId}`
          );
        } catch (error) {
          console.log(
            "Disconnect cleanup failed:",
            error.message
          );
        }
      }
    );
  };