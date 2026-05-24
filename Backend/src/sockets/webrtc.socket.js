
export const registerWebRTCSocket =
  (io, socket) => {
    /* =====================================
       OFFER
    ===================================== */

    socket.on(
      "webrtc:offer",

      (
        {
          roomId,

          offer,

          polite = false,
        },

        callback
      ) => {
        try {
          if (
            !roomId ||
            !offer
          ) {
            throw new Error(
              "Invalid WebRTC offer payload"
            );
          }

          socket
            .to(roomId)
            .emit(
              "webrtc:offer",
              {
                offer,

                polite,

                sender:
                  socket.id,
              }
            );

          callback?.({
            success: true,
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
       ANSWER
    ===================================== */

    socket.on(
      "webrtc:answer",

      (
        {
          roomId,

          answer,
        },

        callback
      ) => {
        try {
          if (
            !roomId ||
            !answer
          ) {
            throw new Error(
              "Invalid WebRTC answer payload"
            );
          }

          socket
            .to(roomId)
            .emit(
              "webrtc:answer",
              {
                answer,

                sender:
                  socket.id,
              }
            );

          callback?.({
            success: true,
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
       ICE CANDIDATE
    ===================================== */

    socket.on(
      "webrtc:ice-candidate",

      (
        {
          roomId,

          candidate,
        },

        callback
      ) => {
        try {
          if (
            !roomId ||
            !candidate
          ) {
            throw new Error(
              "Invalid ICE candidate payload"
            );
          }

          socket
            .to(roomId)
            .emit(
              "webrtc:ice-candidate",
              {
                candidate,

                sender:
                  socket.id,
              }
            );

          callback?.({
            success: true,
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
       ICE RESTART
    ===================================== */

    socket.on(
      "webrtc:ice-restart",

      (
        {
          roomId,
        },

        callback
      ) => {
        try {
          if (
            !roomId
          ) {
            throw new Error(
              "Room ID required"
            );
          }

          socket
            .to(roomId)
            .emit(
              "webrtc:ice-restart",
              {
                sender:
                  socket.id,
              }
            );

          callback?.({
            success: true,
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
       NEGOTIATION NEEDED
    ===================================== */

    socket.on(
      "webrtc:negotiation-needed",

      (
        {
          roomId,
        },

        callback
      ) => {
        try {
          if (
            !roomId
          ) {
            throw new Error(
              "Room ID required"
            );
          }

          socket
            .to(roomId)
            .emit(
              "webrtc:negotiation-needed",
              {
                sender:
                  socket.id,
              }
            );

          callback?.({
            success: true,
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
       CONNECTION STATE UPDATE
    ===================================== */

    socket.on(
      "webrtc:connection-state",

      (
        {
          roomId,

          state,
        },

        callback
      ) => {
        try {
          if (
            !roomId ||
            !state
          ) {
            throw new Error(
              "Invalid connection state payload"
            );
          }

          socket
            .to(roomId)
            .emit(
              "webrtc:connection-state",
              {
                state,

                sender:
                  socket.id,
              }
            );

          callback?.({
            success: true,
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
       MEDIA STATE UPDATE
    ===================================== */

    socket.on(
      "webrtc:media-state",

      (
        {
          roomId,

          micEnabled,

          cameraEnabled,
        },

        callback
      ) => {
        try {
          if (
            !roomId
          ) {
            throw new Error(
              "Room ID required"
            );
          }

          socket
            .to(roomId)
            .emit(
              "webrtc:media-state",
              {
                micEnabled,

                cameraEnabled,

                sender:
                  socket.id,
              }
            );

          callback?.({
            success: true,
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
       USER LEFT
    ===================================== */

    socket.on(
      "webrtc:user-left",

      (
        {
          roomId,
        },

        callback
      ) => {
        try {
          if (
            !roomId
          ) {
            throw new Error(
              "Room ID required"
            );
          }

          socket
            .to(roomId)
            .emit(
              "webrtc:user-left",
              {
                socketId:
                  socket.id,
              }
            );

          socket.leave(
            roomId
          );

          if (
            socket.consultationRoom ===
            roomId
          ) {
            socket.consultationRoom =
              null;
          }

          callback?.({
            success: true,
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
  };