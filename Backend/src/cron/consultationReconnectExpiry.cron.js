import cron from "node-cron";

import ConsultationSession from "../models/consultationSession.model.js";

import {
  CONSULTATION_STATUS,
} from "../services/consultation/consultation.stateMachine.js";

import {
  forceExpireReconnect,
} from "../services/consultation/consultation.service.js";

/* =========================================
   RECONNECT EXPIRY WORKER

   PURPOSE:
   - Auto terminate abandoned reconnects
   - Prevent zombie consultation sessions
   - Prevent infinite reconnect state
========================================= */

const RECONNECT_CHECK_CRON =
  "*/10 * * * * *";

/* =========================================
   START WORKER
========================================= */

export const startReconnectWorker =
  () => {
    cron.schedule(
      RECONNECT_CHECK_CRON,

      async () => {
        try {
          const now =
            new Date();

          /* ===============================
             FIND EXPIRED RECONNECTS
          =============================== */

          const expiredSessions =
            await ConsultationSession.find(
              {
                status:
                  CONSULTATION_STATUS.RECONNECTING,

                reconnectDeadline:
                  {
                    $lte:
                      now,
                  },
              }
            ).select(
              "_id roomId reconnectDeadline"
            );

          if (
            !expiredSessions.length
          ) {
            return;
          }

          console.log(
            `[ReconnectWorker] Expired reconnect sessions found: ${expiredSessions.length}`
          );

          /* ===============================
             PROCESS EXPIRED SESSIONS
          =============================== */

          for (const session of expiredSessions) {
            try {
              await forceExpireReconnect(
                {
                  roomId:
                    session.roomId,
                }
              );

              console.log(
                `[ReconnectWorker] Session expired: ${session.roomId}`
              );
            } catch (error) {
              console.log(
                `[ReconnectWorker] Failed to expire ${session.roomId}:`,
                error.message
              );
            }
          }
        } catch (error) {
          console.log(
            "[ReconnectWorker] Fatal worker error:",
            error.message
          );
        }
      },

      {
        timezone:
          "Asia/Kolkata",
      }
    );

    console.log(
      "[ReconnectWorker] Started"
    );
  };