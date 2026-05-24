// import { useRef } from "react";
// import { useSelector } from "react-redux";
// import { motion, AnimatePresence } from "framer-motion";

// import {
//   Mic,
//   MicOff,
//   Video,
//   VideoOff,
//   PhoneOff,
//   Phone,
//   Signal,
//   X,
// } from "lucide-react";

// // import { useConsultationSocket } from "../../hooks/useConsultationSocket";
// import { useWebRTC } from "../../hooks/useWebRTC";

// /* =========================================
//    VIDEO CALL CORE
// ========================================= */

// export default function VideoCallCore({
//   isOpen,
//   onClose,
//   roomId,
//   role,
// }) {
//   /* =========================================
//      SOCKET LAYER
//   ========================================= */

//   // useConsultationSocket();

//   /* =========================================
//      REDUX STATE
//   ========================================= */

//   const {
//     signalStrength,
//     micEnabled,
//     cameraEnabled,
//     connectionState,
//     callDuration,
//   } = useSelector(
//     (state) => state.media
//   );

//   const {
//     status,
//     reconnecting,
//     forceEnded,
//     terminationReason,
//   } = useSelector(
//     (state) => state.consultation
//   );

//   /* =========================================
//      VIDEO REFS
//   ========================================= */

//   const localVideoRef =
//     useRef(null);

//   const remoteVideoRef =
//     useRef(null);

//   /* =========================================
//      WEBRTC ENGINE
//   ========================================= */

//   const {
//     joinCall,
//     endCall,
//     toggleMic,
//     toggleCamera,
//   } = useWebRTC({
//     roomId,
//     role,

//     onLocalStream: (stream) => {
//       if (localVideoRef.current) {
//         localVideoRef.current.srcObject =
//           stream;
//       }
//     },

//     onRemoteStream: (stream) => {
//       if (remoteVideoRef.current) {
//         remoteVideoRef.current.srcObject =
//           stream;
//       }
//     },
//   });

//   /* =========================================
//      HELPERS
//   ========================================= */

//   const formatTime = (
//     seconds
//   ) => {
//     const mins = Math.floor(
//       seconds / 60
//     );

//     const secs = seconds % 60;

//     return `${mins
//       .toString()
//       .padStart(
//         2,
//         "0"
//       )}:${secs
//       .toString()
//       .padStart(
//         2,
//         "0"
//       )}`;
//   };

//   const handleClose =
//     () => {
//       endCall();
//       onClose();
//     };

//   if (!isOpen) return null;

//   /* =========================================
//      UI
//   ========================================= */

//   return (
//     <AnimatePresence>
//       <motion.div
//         initial={{
//           opacity: 0,
//         }}
//         animate={{
//           opacity: 1,
//         }}
//         exit={{
//           opacity: 0,
//         }}
//         className="fixed inset-0 bg-black/70 backdrop-blur flex items-center justify-center z-50"
//       >
//         <motion.div
//           initial={{
//             scale: 0.9,
//             opacity: 0,
//             y: 40,
//           }}
//           animate={{
//             scale: 1,
//             opacity: 1,
//             y: 0,
//           }}
//           exit={{
//             scale: 0.9,
//             opacity: 0,
//           }}
//           transition={{
//             type: "spring",
//             stiffness: 120,
//           }}
//           className="bg-white w-[950px] max-w-[95vw] rounded-2xl shadow-2xl p-6 relative"
//         >
//           {/* CLOSE BUTTON */}

//           <button
//             onClick={
//               handleClose
//             }
//             className="absolute top-4 right-4 p-2 rounded-full bg-red-500 text-white hover:bg-red-600"
//           >
//             <X size={18} />
//           </button>

//           {/* HEADER */}

//           <div className="flex justify-between items-center mb-4">
//             <div className="flex items-center gap-3 text-sm font-medium text-gray-700">
//               <Signal
//                 size={18}
//               />
//               Signal:{" "}
//               {
//                 signalStrength
//               }
//             </div>

//             <div className="text-sm font-semibold text-gray-800">
//               {formatTime(
//                 callDuration
//               )}
//             </div>
//           </div>

//           {/* RECONNECT BANNER */}

//           {reconnecting && (
//             <div className="mb-4 p-3 rounded-xl bg-yellow-100 text-yellow-800 text-sm font-medium">
//               Reconnecting...
//               Please wait
//             </div>
//           )}

//           {/* FORCE END */}

//           {forceEnded && (
//             <div className="mb-4 p-3 rounded-xl bg-red-100 text-red-700 text-sm font-medium">
//               Consultation
//               ended:{" "}
//               {
//                 terminationReason
//               }
//             </div>
//           )}

//           {/* VIDEO GRID */}

//           <div className="grid grid-cols-2 gap-4">
//             <div className="relative bg-black rounded-xl overflow-hidden">
//               <video
//                 ref={
//                   localVideoRef
//                 }
//                 autoPlay
//                 muted
//                 playsInline
//                 className="w-full h-[340px] object-cover"
//               />

//               <span className="absolute bottom-2 left-2 text-xs text-white bg-black/60 px-2 py-1 rounded">
//                 You
//               </span>
//             </div>

//             <div className="relative bg-black rounded-xl overflow-hidden">
//               <video
//                 ref={
//                   remoteVideoRef
//                 }
//                 autoPlay
//                 playsInline
//                 className="w-full h-[340px] object-cover"
//               />

//               <span className="absolute bottom-2 left-2 text-xs text-white bg-black/60 px-2 py-1 rounded">
//                 Remote
//               </span>
//             </div>
//           </div>

//           {/* ACTIONS */}

//           <div className="flex justify-center gap-4 mt-6">
//             {connectionState ===
//             "DISCONNECTED" ? (
//               <motion.button
//                 whileTap={{
//                   scale: 0.95,
//                 }}
//                 whileHover={{
//                   scale: 1.05,
//                 }}
//                 onClick={
//                   joinCall
//                 }
//                 className="flex items-center gap-2 bg-green-500 text-white px-5 py-2 rounded-full shadow"
//               >
//                 <Phone
//                   size={18}
//                 />
//                 Join Call
//               </motion.button>
//             ) : (
//               <>
//                 <motion.button
//                   whileTap={{
//                     scale: 0.9,
//                   }}
//                   whileHover={{
//                     scale: 1.05,
//                   }}
//                   onClick={
//                     toggleMic
//                   }
//                   className="p-3 rounded-full bg-gray-100 hover:bg-gray-200"
//                 >
//                   {micEnabled ? (
//                     <Mic
//                       size={
//                         20
//                       }
//                     />
//                   ) : (
//                     <MicOff
//                       size={
//                         20
//                       }
//                     />
//                   )}
//                 </motion.button>

//                 <motion.button
//                   whileTap={{
//                     scale: 0.9,
//                   }}
//                   whileHover={{
//                     scale: 1.05,
//                   }}
//                   onClick={
//                     toggleCamera
//                   }
//                   className="p-3 rounded-full bg-gray-100 hover:bg-gray-200"
//                 >
//                   {cameraEnabled ? (
//                     <Video
//                       size={
//                         20
//                       }
//                     />
//                   ) : (
//                     <VideoOff
//                       size={
//                         20
//                       }
//                     />
//                   )}
//                 </motion.button>

//                 <motion.button
//                   whileTap={{
//                     scale: 0.9,
//                   }}
//                   whileHover={{
//                     scale: 1.05,
//                   }}
//                   onClick={
//                     handleClose
//                   }
//                   className="p-3 rounded-full bg-red-500 text-white hover:bg-red-600"
//                 >
//                   <PhoneOff
//                     size={
//                       20
//                     }
//                   />
//                 </motion.button>
//               </>
//             )}
//           </div>
//         </motion.div>
//       </motion.div>
//     </AnimatePresence>
//   );
// }