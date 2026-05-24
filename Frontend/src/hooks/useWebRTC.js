// import {
//   useEffect,
//   useRef,
//   useState,
//   useCallback,
// } from "react";

// import { useDispatch } from "react-redux";

// import { useSocket } from "./useSocket";

// import { RTCCoordinator } from "../components/webrtc/";

// import {
//   getLocalStream,
// } from "../webrtc/peerConnection";

// import {
//   setConnectionState,
//   setLocalStreamReady,
//   setRemoteStreamReady,
//   setMicEnabled,
//   setCameraEnabled,
//   setMediaPermissionGranted,
//   setMediaError,
//   clearMediaError,
//   startCallTimer,
//   stopCallTimer,
// } from "../features/media/mediaSlice";

// import {
//   setConsultationStatus,
//   startReconnect,
//   finishReconnect,
// } from "../features/consultation/consultationSlice";

// /* =========================================
//    PRODUCTION WEBRTC HOOK
// ========================================= */

// export const useWebRTC = ({
//   roomId,

//   role,

//   onLocalStream,

//   onRemoteStream,
// }) => {
//   const dispatch =
//     useDispatch();

//   const {
//     socketRef,
//     connectSocket,
//   } = useSocket();

//   /* =====================================
//      REFS
//   ===================================== */

//   const peerRef =
//     useRef(null);

//   const coordinatorRef =
//     useRef(null);

//   const localStreamRef =
//     useRef(null);

//   const remoteStreamRef =
//     useRef(null);

//   const statsIntervalRef =
//     useRef(null);

//   const heartbeatIntervalRef =
//     useRef(null);

//   /* =====================================
//      LOCAL STATE
//   ===================================== */

//   const [
//     initialized,
//     setInitialized,
//   ] = useState(false);

//   /* =====================================
//      CREATE PEER
//   ===================================== */

//   const createPeerConnection =
//     useCallback(async () => {
//       const socket =
//         socketRef.current;

//       if (!socket) {
//         throw new Error(
//           "Socket unavailable"
//         );
//       }

//       const localStream =
//         localStreamRef.current;

//       if (
//         !localStream
//       ) {
//         throw new Error(
//           "Local stream unavailable"
//         );
//       }

//       const pc =
//         new RTCPeerConnection(
//           {
//             iceServers: [],
//             iceTransportPolicy:
//               "all",
//           }
//         );

//       /* ===============================
//          ADD LOCAL TRACKS
//       =============================== */

//       localStream
//         .getTracks()
//         .forEach(
//           (track) => {
//             pc.addTrack(
//               track,
//               localStream
//             );
//           }
//         );

//       /* ===============================
//          REMOTE STREAM
//       =============================== */

//       const remoteStream =
//         new MediaStream();

//       remoteStreamRef.current =
//         remoteStream;

//       pc.ontrack =
//         (
//           event
//         ) => {
//           event.streams[0]
//             .getTracks()
//             .forEach(
//               (
//                 track
//               ) => {
//                 remoteStream.addTrack(
//                   track
//                 );
//               }
//             );

//           dispatch(
//             setRemoteStreamReady(
//               true
//             )
//           );

//           onRemoteStream?.(
//             remoteStream
//           );
//         };

//       /* ===============================
//          CONNECTION STATE
//       =============================== */

//       pc.onconnectionstatechange =
//         () => {
//           const state =
//             pc.connectionState;

//           dispatch(
//             setConnectionState(
//               state.toUpperCase()
//             )
//           );

//           if (
//             state ===
//             "connected"
//           ) {
//             dispatch(
//               clearMediaError()
//             );

//             dispatch(
//               startCallTimer()
//             );

//             dispatch(
//               setConsultationStatus(
//                 "IN_PROGRESS"
//               )
//             );

//             socket.emit(
//               "consultation:start",
//               {
//                 roomId,
//               }
//             );
//           }

//           if (
//             state ===
//               "failed" ||
//             state ===
//               "disconnected"
//           ) {
//             dispatch(
//               startReconnect(
//                 {}
//               )
//             );

//             socket.emit(
//               "consultation:participant-disconnected",
//               {
//                 roomId,
//               }
//             );
//           }

//           if (
//             state ===
//             "closed"
//           ) {
//             dispatch(
//               stopCallTimer()
//             );
//           }
//         };

//       /* ===============================
//          ICE STATE
//       =============================== */

//       pc.oniceconnectionstatechange =
//         () => {
//           console.log(
//             "ICE State:",
//             pc.iceConnectionState
//           );
//         };

//       peerRef.current =
//         pc;

//       return pc;
//     }, [
//       dispatch,
//       onRemoteStream,
//       roomId,
//       socketRef,
//     ]);

//   /* =====================================
//      INITIALIZE MEDIA
//   ===================================== */

//   const initializeMedia =
//     useCallback(async () => {
//       try {
//         dispatch(
//           clearMediaError()
//         );

//         const stream =
//           await getLocalStream();

//         localStreamRef.current =
//           stream;

//         dispatch(
//           setMediaPermissionGranted(
//             true
//           )
//         );

//         dispatch(
//           setLocalStreamReady(
//             true
//           )
//         );

//         onLocalStream?.(
//           stream
//         );

//         return stream;
//       } catch (error) {
//         dispatch(
//           setMediaError(
//             error.message
//           )
//         );

//         throw error;
//       }
//     }, [
//       dispatch,
//       onLocalStream,
//     ]);

//   /* =====================================
//      JOIN CALL
//   ===================================== */

//   const joinCall =
//     useCallback(async () => {
//       try {
//         connectSocket();

//         const socket =
//           socketRef.current;

//         if (!socket) {
//           throw new Error(
//             "Socket unavailable"
//           );
//         }

//         /* ===============================
//            INIT MEDIA
//         =============================== */

//         if (
//           !localStreamRef.current
//         ) {
//           await initializeMedia();
//         }

//         /* ===============================
//            CREATE PEER
//         =============================== */

//         const pc =
//           await createPeerConnection();

//         /* ===============================
//            RTC COORDINATOR
//         =============================== */

//         coordinatorRef.current =
//           new RTCCoordinator(
//             {
//               socket,

//               peerConnection:
//                 pc,

//               roomId,

//               polite:
//                 role ===
//                 "PATIENT",

//               onConnectionRecovered:
//                 () => {
//                   dispatch(
//                     finishReconnect()
//                   );
//                 },
//             }
//           );

//         /* ===============================
//            CONSULTATION JOIN
//         =============================== */

//         const joinEvent =
//           role ===
//           "DOCTOR"
//             ? "consultation:doctor-join"
//             : "consultation:patient-join";

//         socket.emit(
//           joinEvent,
//           {
//             roomId,
//           }
//         );

//         /* ===============================
//            START CONNECTING
//         =============================== */

//         socket.emit(
//           "consultation:start-connecting",
//           {
//             roomId,
//           }
//         );

//         /* ===============================
//            HEARTBEAT
//         =============================== */

//         heartbeatIntervalRef.current =
//           setInterval(
//             () => {
//               socket.emit(
//                 "consultation:heartbeat",
//                 {
//                   roomId,
//                 }
//               );
//             },
//             5000
//           );

//         /* ===============================
//            STATS MONITORING
//         =============================== */

//         statsIntervalRef.current =
//           setInterval(
//             async () => {
//               if (
//                 !peerRef.current
//               ) {
//                 return;
//               }

//               try {
//                 const stats =
//                   await peerRef.current.getStats();

//                 stats.forEach(
//                   (
//                     report
//                   ) => {
//                     if (
//                       report.type ===
//                       "candidate-pair"
//                     ) {
//                       console.log(
//                         "RTT:",
//                         report.currentRoundTripTime
//                       );
//                     }
//                   }
//                 );
//               } catch (error) {
//                 console.log(
//                   "Stats failed:",
//                   error
//                 );
//               }
//             },
//             5000
//           );

//         setInitialized(
//           true
//         );
//       } catch (error) {
//         dispatch(
//           setMediaError(
//             error.message
//           )
//         );
//       }
//     }, [
//       connectSocket,

//       socketRef,

//       roomId,

//       role,

//       dispatch,

//       initializeMedia,

//       createPeerConnection,
//     ]);

//   /* =====================================
//      TOGGLE MIC
//   ===================================== */

//   const toggleMic =
//     useCallback(() => {
//       const stream =
//         localStreamRef.current;

//       if (!stream) {
//         return;
//       }

//       const audioTrack =
//         stream
//           .getAudioTracks()[0];

//       if (!audioTrack) {
//         return;
//       }

//       audioTrack.enabled =
//         !audioTrack.enabled;

//       dispatch(
//         setMicEnabled(
//           audioTrack.enabled
//         )
//       );

//       socketRef.current?.emit(
//         "webrtc:media-state",
//         {
//           roomId,

//           micEnabled:
//             audioTrack.enabled,
//         }
//       );
//     }, [
//       dispatch,
//       roomId,
//       socketRef,
//     ]);

//   /* =====================================
//      TOGGLE CAMERA
//   ===================================== */

//   const toggleCamera =
//     useCallback(() => {
//       const stream =
//         localStreamRef.current;

//       if (!stream) {
//         return;
//       }

//       const videoTrack =
//         stream
//           .getVideoTracks()[0];

//       if (!videoTrack) {
//         return;
//       }

//       videoTrack.enabled =
//         !videoTrack.enabled;

//       dispatch(
//         setCameraEnabled(
//           videoTrack.enabled
//         )
//       );

//       socketRef.current?.emit(
//         "webrtc:media-state",
//         {
//           roomId,

//           cameraEnabled:
//             videoTrack.enabled,
//         }
//       );
//     }, [
//       dispatch,
//       roomId,
//       socketRef,
//     ]);

//   /* =====================================
//      END CALL
//   ===================================== */

//   const endCall =
//     useCallback(() => {
//       try {
//         const socket =
//           socketRef.current;

//         /* ===============================
//            CONSULTATION END
//         =============================== */

//         socket?.emit(
//           "consultation:end",
//           {
//             roomId,
//           }
//         );

//         socket?.emit(
//           "webrtc:user-left",
//           {
//             roomId,
//           }
//         );

//         /* ===============================
//            CLEANUP TRACKS
//         =============================== */

//         localStreamRef.current
//           ?.getTracks()
//           .forEach(
//             (
//               track
//             ) =>
//               track.stop()
//           );

//         remoteStreamRef.current
//           ?.getTracks()
//           .forEach(
//             (
//               track
//             ) =>
//               track.stop()
//           );

//         /* ===============================
//            CLEANUP PEER
//         =============================== */

//         peerRef.current?.close();

//         coordinatorRef.current?.cleanup();

//         /* ===============================
//            CLEAR INTERVALS
//         =============================== */

//         clearInterval(
//           heartbeatIntervalRef.current
//         );

//         clearInterval(
//           statsIntervalRef.current
//         );

//         /* ===============================
//            RESET
//         =============================== */

//         peerRef.current =
//           null;

//         coordinatorRef.current =
//           null;

//         localStreamRef.current =
//           null;

//         remoteStreamRef.current =
//           null;

//         dispatch(
//           stopCallTimer()
//         );

//         dispatch(
//           setConnectionState(
//             "DISCONNECTED"
//           )
//         );

//         dispatch(
//           setLocalStreamReady(
//             false
//           )
//         );

//         dispatch(
//           setRemoteStreamReady(
//             false
//           )
//         );

//         setInitialized(
//           false
//         );
//       } catch (error) {
//         console.log(
//           "End call failed:",
//           error
//         );
//       }
//     }, [
//       dispatch,
//       roomId,
//       socketRef,
//     ]);

//   /* =====================================
//      NETWORK RECOVERY
//   ===================================== */

//   useEffect(() => {
//     const handleOnline =
//       async () => {
//         try {
//           if (
//             coordinatorRef.current
//           ) {
//             await coordinatorRef.current.restartIce();
//           }
//         } catch (error) {
//           console.log(
//             "Recovery failed:",
//             error
//           );
//         }
//       };

//     window.addEventListener(
//       "online",
//       handleOnline
//     );

//     return () => {
//       window.removeEventListener(
//         "online",
//         handleOnline
//       );
//     };
//   }, []);

//   /* =====================================
//      AUTO CLEANUP
//   ===================================== */

//   useEffect(() => {
//     return () => {
//       if (
//         initialized
//       ) {
//         endCall();
//       }
//     };
//   }, [
//     initialized,
//     endCall,
//   ]);

//   /* =====================================
//      EXPORTS
//   ===================================== */

//   return {
//     joinCall,

//     endCall,

//     toggleMic,

//     toggleCamera,
//   };
// };