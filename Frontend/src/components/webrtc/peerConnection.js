import { turnCredentialsApi } from "../../api/consulation.api";

/* =========================================
   CREATE PEER CONNECTION
========================================= */

export const createPeerConnection =
  async (
    localStream,
    socket,
    callIdRef,
    roomId,
    onRemoteStream,
    onConnectionStateChange
  ) => {
    try {
      /* =====================================
         GET TURN / ICE SERVERS
      ===================================== */

      const response =
        await turnCredentialsApi();

      const {
        iceServers = [],
      } = response;

      /* =====================================
         PEER CONNECTION
      ===================================== */

      const pc =
        new RTCPeerConnection(
          {
            iceServers,

            iceTransportPolicy:
              "all",

            bundlePolicy:
              "balanced",

            rtcpMuxPolicy:
              "require",
          }
        );

      /* =====================================
         CONNECTION TIMEOUT
      ===================================== */

      let connectionTimeout =
        setTimeout(
          () => {
            if (
              pc.connectionState !==
              "connected"
            ) {
              console.log(
                "Peer connection timeout"
              );

              pc.close();
            }
          },

          30000
        );

      /* =====================================
         ADD LOCAL TRACKS
      ===================================== */

      localStream
        .getTracks()
        .forEach(
          (track) => {
            pc.addTrack(
              track,
              localStream
            );
          }
        );

      /* =====================================
         REMOTE STREAM
      ===================================== */

      const remoteStream =
        new MediaStream();

      const addedTracks =
        new Set();

      pc.ontrack =
        (event) => {
          event.streams[0]
            .getTracks()
            .forEach(
              (
                track
              ) => {
                if (
                  addedTracks.has(
                    track.id
                  )
                ) {
                  return;
                }

                addedTracks.add(
                  track.id
                );

                remoteStream.addTrack(
                  track
                );
              }
            );

          onRemoteStream?.(
            remoteStream
          );
        };

      /* =====================================
         ICE CONNECTION STATE
      ===================================== */

      pc.oniceconnectionstatechange =
        async () => {
          console.log(
            "ICE state:",
            pc.iceConnectionState
          );

          /* ===============================
             ICE FAILURE RECOVERY
          =============================== */

          if (
            pc.iceConnectionState ===
            "failed"
          ) {
            socket.emit(
              "webrtc:ice-restart",
              {
                roomId,

                callId:
                  callIdRef.current,
              }
            );
          }
        };

      /* =====================================
         PEER CONNECTION STATE
      ===================================== */

      pc.onconnectionstatechange =
        () => {
          const state =
            pc.connectionState;

          console.log(
            "Peer connection state:",
            state
          );

          /* ===============================
             CLEAR TIMEOUT
          =============================== */

          if (
            state ===
            "connected"
          ) {
            clearTimeout(
              connectionTimeout
            );
          }

          onConnectionStateChange?.(
            state
          );
        };

      /* =====================================
         ICE GATHERING
      ===================================== */

      pc.onicegatheringstatechange =
        () => {
          console.log(
            "ICE gathering state:",
            pc.iceGatheringState
          );
        };

      /* =====================================
         ICE CANDIDATE
      ===================================== */

      pc.onicecandidate =
        ({
          candidate,
        }) => {
          if (
            !candidate
          ) {
            return;
          }

          socket.emit(
            "webrtc:ice-candidate",
            {
              roomId,

              candidate,

              callId:
                callIdRef.current,
            }
          );
        };

      /* =====================================
         NEGOTIATION NEEDED
      ===================================== */

      pc.onnegotiationneeded =
        () => {
          console.log(
            "Negotiation needed"
          );
        };

      /* =====================================
         SIGNALING STATE
      ===================================== */

      pc.onsignalingstatechange =
        () => {
          console.log(
            "Signaling state:",
            pc.signalingState
          );
        };

      /* =====================================
         CLEANUP
      ===================================== */

      pc.cleanup = () => {
        try {
          clearTimeout(
            connectionTimeout
          );

          pc.getSenders().forEach(
            (
              sender
            ) => {
              if (
                sender.track
              ) {
                sender.track.stop();
              }
            }
          );

          pc.close();
        } catch (error) {
          console.log(
            "Peer cleanup failed:",
            error
          );
        }
      };

      return pc;
    } catch (error) {
      console.log(
        "Peer connection error:",
        error
      );

      throw error;
    }
  };