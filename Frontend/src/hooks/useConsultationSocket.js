// import { useEffect } from "react";

// import { useDispatch } from "react-redux";

// import { useSocket } from "./useSocket";

// import {
//   setConsultationSession,

//   setConsultationStatus,

//   setConnecting,

//   startReconnect,

//   // finishReconnect,

//   terminateConsultation,

//   // resetConsultationState,
// } from "../features/consultation/consultationSlice";

// /* =========================================
//    CONSULTATION SOCKET HOOK
// ========================================= */

// export const useConsultationSocket =
//   () => {
//     const dispatch =
//       useDispatch();

//     const {
//       socketRef,

//       connectSocket,
//     } = useSocket();

//     useEffect(() => {
//       connectSocket();

//       const socket =
//         socketRef.current;

//       if (!socket) {
//         return;
//       }

//       /* ===================================
//          DOCTOR JOINED
//       =================================== */

//       const handleDoctorJoined =
//         ({
//           roomId,

//           callId,

//           status,
//         }) => {
//           dispatch(
//             setConsultationSession(
//               {
//                 roomId,

//                 callId,

//                 status,
//               }
//             )
//           );
//         };

//       /* ===================================
//          PATIENT JOINED
//       =================================== */

//       const handlePatientJoined =
//         ({
//           roomId,

//           callId,

//           status,
//         }) => {
//           dispatch(
//             setConsultationSession(
//               {
//                 roomId,

//                 callId,

//                 status,
//               }
//             )
//           );
//         };

//       /* ===================================
//          CONNECTING
//       =================================== */

//       const handleConnecting =
//         ({
//           status,
//         }) => {
//           dispatch(
//             setConnecting()
//           );

//           dispatch(
//             setConsultationStatus(
//               status
//             )
//           );
//         };

//       /* ===================================
//          CONSULTATION STARTED
//       =================================== */

//       const handleStarted =
//         ({
//           status,

//           startedAt,
//         }) => {
//           dispatch(
//             setConsultationSession(
//               {
//                 status,

//                 startedAt,
//               }
//             )
//           );
//         };

//       /* ===================================
//          RECONNECTING
//       =================================== */

//       const handleReconnect =
//         ({
//           reconnectDeadline,
//         }) => {
//           dispatch(
//             startReconnect(
//               {
//                 reconnectDeadline,
//               }
//             )
//           );
//         };

//       /* ===================================
//          RECONNECTED
//       =================================== */

//       // const handleResumed =
//       //   ({
//       //     status,
//       //   }) => {
//       //     dispatch(
//       //       finishReconnect()
//       //     );

//       //     dispatch(
//       //       setConsultationStatus(
//       //         status
//       //       )
//       //     );
//       //   };

//       /* ===================================
//          CONSULTATION ENDED
//       =================================== */

//       const handleEnded =
//         ({
//           status,

//           reason,
//         }) => {
//           dispatch(
//             terminateConsultation(
//               {
//                 status,

//                 reason,
//               }
//             )
//           );
//         };

//       /* ===================================
//          FORCE ENDED
//       =================================== */

//       const handleForceEnded =
//         ({
//           status,

//           reason,
//         }) => {
//           dispatch(
//             terminateConsultation(
//               {
//                 status,

//                 reason,
//               }
//             )
//           );
//         };

//       /* ===================================
//          FAILED
//       =================================== */

//       const handleFailed =
//         ({
//           status,

//           reason,
//         }) => {
//           dispatch(
//             terminateConsultation(
//               {
//                 status,

//                 reason,
//               }
//             )
//           );
//         };

//       /* ===================================
//          SOCKET EVENTS
//       =================================== */

//       socket.on(
//         "consultation:doctor-joined",

//         handleDoctorJoined
//       );

//       socket.on(
//         "consultation:patient-joined",

//         handlePatientJoined
//       );

//       socket.on(
//         "consultation:connecting",

//         handleConnecting
//       );

//       socket.on(
//         "consultation:started",

//         handleStarted
//       );

//       socket.on(
//         "consultation:reconnecting",

//         handleReconnect
//       );

//       // socket.on(
//       //   "consultation:resumed",

//       //   handleResumed
//       // );

//       socket.on(
//         "consultation:ended",

//         handleEnded
//       );

//       socket.on(
//         "consultation:force-ended",

//         handleForceEnded
//       );

//       socket.on(
//         "consultation:failed",

//         handleFailed
//       );

//       /* ===================================
//          CLEANUP
//       =================================== */

//       return () => {
//         socket.off(
//           "consultation:doctor-joined",

//           handleDoctorJoined
//         );

//         socket.off(
//           "consultation:patient-joined",

//           handlePatientJoined
//         );

//         socket.off(
//           "consultation:connecting",

//           handleConnecting
//         );

//         socket.off(
//           "consultation:started",

//           handleStarted
//         );

//         socket.off(
//           "consultation:reconnecting",

//           handleReconnect
//         );

//         // socket.off(
//         //   "consultation:resumed",

//         //   handleResumed
//         // );

//         socket.off(
//           "consultation:ended",

//           handleEnded
//         );

//         socket.off(
//           "consultation:force-ended",

//           handleForceEnded
//         );

//         socket.off(
//           "consultation:failed",

//           handleFailed
//         );

//         // dispatch(
//         //   resetConsultationState()
//         // );
//       };
//     }, [
//       dispatch,

//       connectSocket,

//       socketRef,
//     ]);
//   };