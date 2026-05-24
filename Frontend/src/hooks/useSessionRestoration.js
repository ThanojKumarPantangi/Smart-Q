import { useEffect,useRef } from "react";
import { useDispatch } from "react-redux";

import {
  getActiveConsultationApi,
} from "../api/consultation.api";

import {
  setConsultationSession,
  startReconnect,
  terminateConsultation,
} from "../features/consultation/consultationSlice";

/* =========================================
   SESSION RESTORATION HOOK

   PURPOSE:
   - Restore active consultation after refresh
   - Restore reconnect state
   - Recover abandoned session
========================================= */

export const useSessionRestoration =
  ({
    socket,

    onRestore,
  }) => {
    const dispatch =
      useDispatch();

    const restoringRef =
      useRef(false);

    useEffect(() => {
      const restoreSession =
        async () => {
          try {
            if (
              restoringRef.current
            ) {
              return;
            }

            restoringRef.current =
              true;

            /* ===============================
               FETCH ACTIVE SESSION
            =============================== */

            const response =
              await getActiveConsultationApi();

            const session =
              response?.session;

            if (!session) {
              restoringRef.current =
                false;

              return;
            }

            /* ===============================
               TERMINAL STATE
            =============================== */

            const terminalStates =
              [
                "COMPLETED",

                "FAILED",

                "EXPIRED",

                "FORCE_ENDED",

                "CANCELLED",
              ];

            if (
              terminalStates.includes(
                session.status
              )
            ) {
              dispatch(
                terminateConsultation(
                  {
                    status:
                      session.status,

                    reason:
                      session.terminationReason,
                  }
                )
              );

              restoringRef.current =
                false;

              return;
            }

            /* ===============================
               RESTORE STORE
            =============================== */

            dispatch(
              setConsultationSession(
                {
                  roomId:
                    session.roomId,

                  callId:
                    session.callId,

                  tokenId:
                    session.token,

                  role:
                    session.role,

                  status:
                    session.status,

                  startedAt:
                    session.startedAt,

                  reconnectDeadline:
                    session.reconnectDeadline,
                }
              )
            );

            /* ===============================
               RECONNECTING STATE
            =============================== */

            if (
              session.status ===
              "RECONNECTING"
            ) {
              dispatch(
                startReconnect(
                  {
                    reconnectDeadline:
                      session.reconnectDeadline,
                  }
                )
              );
            }

            /* ===============================
               SOCKET ROOM RESTORE
            =============================== */

            socket.emit(
              "consultation:resume",
              {
                roomId:
                  session.roomId,
              }
            );

            /* ===============================
               CALLBACK
            =============================== */

            onRestore?.(
              session
            );

            restoringRef.current =
              false;
          } catch (error) {
            console.log(
              "Session restoration failed:",
              error
            );

            restoringRef.current =
              false;
          }
        };

      if (socket) {
        restoreSession();
      }
    }, [
      dispatch,

      socket,

      onRestore,
    ]);
  };