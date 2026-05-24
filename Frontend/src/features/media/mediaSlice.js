// import { createSlice } from "@reduxjs/toolkit";

// const initialState = {
//   /* =========================================
//      LOCAL MEDIA STATE
//   ========================================= */

//   micEnabled: true,
//   cameraEnabled: true,

//   localStreamReady: false,
//   remoteStreamReady: false,

//   /* =========================================
//      CONNECTION STATE
//   ========================================= */

//   connectionState: "DISCONNECTED",
//   /*
//     DISCONNECTED
//     CONNECTING
//     CONNECTED
//     RECONNECTING
//     FAILED
//   */

//   signalStrength: "Disconnected",
//   /*
//     Excellent
//     Good
//     Weak
//     Poor
//     Disconnected
//   */

//   /* =========================================
//      CALL TIMER
//   ========================================= */

//   callStarted: false,
//   callDuration: 0,

//   /* =========================================
//      DEVICE / PERMISSION
//   ========================================= */

//   mediaPermissionGranted: false,
//   selectedCameraId: null,
//   selectedMicId: null,

//   /* =========================================
//      ERROR
//   ========================================= */

//   mediaError: null,
// };

// const mediaSlice = createSlice({
//   name: "media",
//   initialState,

//   reducers: {
//     /* =========================================
//        LOCAL DEVICE STATE
//     ========================================= */

//     setMicEnabled: (state, action) => {
//       state.micEnabled = action.payload;
//     },

//     setCameraEnabled: (state, action) => {
//       state.cameraEnabled = action.payload;
//     },

//     setMediaPermissionGranted: (
//       state,
//       action
//     ) => {
//       state.mediaPermissionGranted =
//         action.payload;
//     },

//     /* =========================================
//        STREAM STATUS
//     ========================================= */

//     setLocalStreamReady: (
//       state,
//       action
//     ) => {
//       state.localStreamReady =
//         action.payload;
//     },

//     setRemoteStreamReady: (
//       state,
//       action
//     ) => {
//       state.remoteStreamReady =
//         action.payload;
//     },

//     /* =========================================
//        PEER CONNECTION STATE
//     ========================================= */

//     setConnectionState: (
//       state,
//       action
//     ) => {
//       state.connectionState =
//         action.payload;
//     },

//     setSignalStrength: (
//       state,
//       action
//     ) => {
//       state.signalStrength =
//         action.payload;
//     },

//     /* =========================================
//        CALL TIMER
//     ========================================= */

//     startCallTimer: (state) => {
//       state.callStarted = true;
//     },

//     stopCallTimer: (state) => {
//       state.callStarted = false;
//       state.callDuration = 0;
//     },

//     incrementCallDuration: (state) => {
//       if (state.callStarted) {
//         state.callDuration += 1;
//       }
//     },

//     /* =========================================
//        DEVICE SELECTION
//     ========================================= */

//     setSelectedCameraId: (
//       state,
//       action
//     ) => {
//       state.selectedCameraId =
//         action.payload;
//     },

//     setSelectedMicId: (
//       state,
//       action
//     ) => {
//       state.selectedMicId =
//         action.payload;
//     },

//     /* =========================================
//        ERROR
//     ========================================= */

//     setMediaError: (
//       state,
//       action
//     ) => {
//       state.mediaError =
//         action.payload;
//     },

//     clearMediaError: (state) => {
//       state.mediaError = null;
//     },

//     /* =========================================
//        RESET
//     ========================================= */

//     resetMediaState: () => initialState,
//   },
// });

// export const {
//   setMicEnabled,
//   setCameraEnabled,

//   setMediaPermissionGranted,

//   setLocalStreamReady,
//   setRemoteStreamReady,

//   setConnectionState,
//   setSignalStrength,

//   startCallTimer,
//   stopCallTimer,
//   incrementCallDuration,

//   setSelectedCameraId,
//   setSelectedMicId,

//   setMediaError,
//   clearMediaError,

//   resetMediaState,
// } = mediaSlice.actions;

// export default mediaSlice.reducer;