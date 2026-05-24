import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";

import VideoCallCore from "../../components/webrtc/VideoCallCore";
import { useConsultationSocket } from "../../hooks/useConsultationSocket";

import {
  setConsultationSession,
} from "../../features/consultation/consultationSlice";

import {
  getMyActiveConsultationApi,
} from "../../api/consultation.api";

/* =========================================
   CONSULTATION WAITING ROOM
========================================= */

export default function ConsultationWaitingRoom({
  role,
}) {
  const dispatch = useDispatch();

  /* =========================================
     SOCKET LAYER
  ========================================= */

  useConsultationSocket();

  /* =========================================
     REDUX STATE
  ========================================= */

  const {
    roomId,
    callId,
    status,
    reconnecting,
    forceEnded,
    terminationReason,
  } = useSelector(
    (state) => state.consultation
  );

  /* =========================================
     REFRESH RECOVERY
  ========================================= */

  useEffect(() => {
    const restoreConsultation =
      async () => {
        try {
          const res =
            await getMyActiveConsultationApi();

          if (
            !res?.data
          ) {
            return;
          }

          dispatch(
            setConsultationSession({
              roomId:
                res.data.roomId,
              callId:
                res.data.callId,
              tokenId:
                res.data.token?._id,
              role,
              status:
                res.data.status,
              reconnectDeadline:
                res.data
                  .reconnectDeadline,
            })
          );
        } catch (error) {
          console.error(
            "Consultation restore failed:",
            error
          );
        }
      };

    restoreConsultation();
  }, [
    dispatch,
    role,
  ]);

  /* =========================================
     NO ACTIVE SESSION
  ========================================= */

  if (!roomId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">
            No Active
            Consultation
          </h2>

          <p className="text-gray-500">
            Waiting for
            doctor to call
            your token...
          </p>
        </div>
      </div>
    );
  }

  /* =========================================
     WAITING STATES
  ========================================= */

  const waitingStates = [
    "WAITING_FOR_DOCTOR",
    "WAITING_FOR_PATIENT",
    "READY",
    "CONNECTING",
    "RECONNECTING",
  ];

  const shouldOpenVideo =
    waitingStates.includes(
      status
    ) ||
    status ===
      "IN_PROGRESS";

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* HEADER */}

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h1 className="text-2xl font-bold mb-2">
            Remote
            Consultation
          </h1>

          <p className="text-gray-600">
            Current
            Status:{" "}
            <span className="font-semibold">
              {status}
            </span>
          </p>

          {reconnecting && (
            <p className="mt-3 text-yellow-600 font-medium">
              Reconnecting...
              please stay
              on this page
            </p>
          )}

          {forceEnded && (
            <p className="mt-3 text-red-600 font-medium">
              Consultation
              ended:{" "}
              {
                terminationReason
              }
            </p>
          )}
        </div>

        {/* WAITING CARD */}

        {!shouldOpenVideo && (
          <div className="bg-white rounded-2xl shadow p-8 text-center">
            <h2 className="text-lg font-semibold">
              Please wait
            </h2>

            <p className="text-gray-500 mt-2">
              Your doctor
              will start the
              consultation
              soon.
            </p>
          </div>
        )}

        {/* VIDEO CALL */}

        {shouldOpenVideo && (
          <VideoCallCore
            isOpen={true}
            roomId={roomId}
            role={role}
            onClose={() =>
              console.log(
                "Consultation popup closed"
              )
            }
          />
        )}
      </div>
    </div>
  );
}