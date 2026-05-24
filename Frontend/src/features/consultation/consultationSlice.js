// // mediaSlice.js

// import { createSlice } from "@reduxjs/toolkit";

// /* =========================================
//    INITIAL STATE
// ========================================= */

// const initialState = {
//   /* =====================================
//      LOCAL MEDIA
//   ===================================== */

//   micEnabled: true,

//   cameraEnabled: true,

//   mediaPermissionGranted:
//     false,

//   /* =====================================
//      STREAMS
//   ===================================== */

//   localStreamReady: false,

//   remoteStreamReady: false,

//   /* =====================================
//      CONNECTION
//   ===================================== */

//   connectionState:
//     "DISCONNECTED",
//   /*
//     DISCONNECTED
//     CONNECTING
//     CONNECTED
//     DISCONNECTED
//     FAILED
//     CLOSED
//   */

//   iceConnectionState:
//     "new",

//   signalStrength:
//     "Disconnected",

//   /* =====================================
//      DEVICES
//   ===================================== */

//   selectedCameraId:
//     null,

//   selectedMicId:
//     null,

//   /* =====================================
//      CALL TIMER
//   ===================================== */

//   callStarted: false,

//   callDuration: 0,

//   /* =====================================
//      NETWORK STATS
//   ===================================== */

//   networkStats: {
//     rtt: 0,

//     jitter: 0,

//     packetsLost: 0,

//     bitrate: 0,
//   },

//   /* =====================================
//      ERRORS
//   ===================================== */

//   mediaError: null,
// };

// /* =========================================
//    SLICE
// ========================================= */

// const mediaSlice =
//   createSlice({
//     name: "media",

//     initialState,

//     reducers: {
//       /* =================================
//          MEDIA CONTROLS
//       ================================= */

//       setMicEnabled:
//         (
//           state,
//           action
//         ) => {
//           state.micEnabled =
//             action.payload;
//         },

//       setCameraEnabled:
//         (
//           state,
//           action
//         ) => {
//           state.cameraEnabled =
//             action.payload;
//         },

//       /* =================================
//          PERMISSIONS
//       ================================= */

//       setMediaPermissionGranted:
//         (
//           state,
//           action
//         ) => {
//           state.mediaPermissionGranted =
//             action.payload;
//         },

//       /* =================================
//          STREAM READY
//       ================================= */

//       setLocalStreamReady:
//         (
//           state,
//           action
//         ) => {
//           state.localStreamReady =
//             action.payload;
//         },

//       setRemoteStreamReady:
//         (
//           state,
//           action
//         ) => {
//           state.remoteStreamReady =
//             action.payload;
//         },

//       /* =================================
//          CONNECTION STATE
//       ================================= */

//       setConnectionState:
//         (
//           state,
//           action
//         ) => {
//           state.connectionState =
//             action.payload;
//         },

//       setIceConnectionState:
//         (
//           state,
//           action
//         ) => {
//           state.iceConnectionState =
//             action.payload;
//         },

//       setSignalStrength:
//         (
//           state,
//           action
//         ) => {
//           state.signalStrength =
//             action.payload;
//         },

//       /* =================================
//          DEVICES
//       ================================= */

//       setSelectedCameraId:
//         (
//           state,
//           action
//         ) => {
//           state.selectedCameraId =
//             action.payload;
//         },

//       setSelectedMicId:
//         (
//           state,
//           action
//         ) => {
//           state.selectedMicId =
//             action.payload;
//         },

//       /* =================================
//          CALL TIMER
//       ================================= */

//       startCallTimer:
//         (
//           state
//         ) => {
//           state.callStarted =
//             true;
//         },

//       stopCallTimer:
//         (
//           state
//         ) => {
//           state.callStarted =
//             false;

//           state.callDuration =
//             0;
//         },

//       incrementCallDuration:
//         (
//           state
//         ) => {
//           if (
//             state.callStarted
//           ) {
//             state.callDuration += 1;
//           }
//         },

//       /* =================================
//          NETWORK STATS
//       ================================= */

//       updateNetworkStats:
//         (
//           state,
//           action
//         ) => {
//           state.networkStats =
//             {
//               ...state.networkStats,

//               ...action.payload,
//             };
//         },

//       /* =================================
//          ERRORS
//       ================================= */

//       setMediaError:
//         (
//           state,
//           action
//         ) => {
//           state.mediaError =
//             action.payload;
//         },

//       clearMediaError:
//         (
//           state
//         ) => {
//           state.mediaError =
//             null;
//         },

//       /* =================================
//          RESET
//       ================================= */

//       resetMediaState:
//         () => initialState,
//     },
//   });

// /* =========================================
//    EXPORT ACTIONS
// ========================================= */

// export const {
//   setMicEnabled,

//   setCameraEnabled,

//   setMediaPermissionGranted,

//   setLocalStreamReady,

//   setRemoteStreamReady,

//   setConnectionState,

//   setIceConnectionState,

//   setSignalStrength,

//   setSelectedCameraId,

//   setSelectedMicId,

//   startCallTimer,

//   stopCallTimer,

//   incrementCallDuration,

//   updateNetworkStats,

//   setMediaError,

//   clearMediaError,

//   resetMediaState,
// } = mediaSlice.actions;

// /* =========================================
//    EXPORT REDUCER
// ========================================= */

// export default mediaSlice.reducer;