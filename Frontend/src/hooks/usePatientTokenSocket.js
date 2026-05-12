// import {useTokenSocket} from "./useTokenSocket";

// export default function usePatientTokenSocket({
//   socketRef,
//   token,
//   setToken,
//   showToast,
// }) {
//   useTokenSocket({
//     socketRef,
//     token,

//     /* ---------------- CALLED ---------------- */
//     onCalled: ({ tokenId, doctorName }) => {
//       if (!tokenId) return;

//       setToken((prev) => {
//         if (!prev || prev._id !== tokenId) return prev;

//         showToast({
//           type: "success",
//           message: `Your token #${prev.tokenNumber} is being called by Dr. ${doctorName}.`,
//         });

//         sessionStorage.setItem("doctorName", doctorName);

//         return {
//           ...prev,
//           doctorName,
//           status: "CALLED",
//         };
//       });
//     },

//     /* ---------------- SKIPPED ---------------- */
//     onSkipped: ({ tokenId }) => {
//       if (!tokenId) return;

//       setToken((prev) => {
//         if (!prev || prev._id !== tokenId) return prev;

//         showToast({
//           type: "error",
//           message: `Your token #${prev.tokenNumber} was skipped.`,
//         });

//         sessionStorage.removeItem("doctorName");

//         return null;
//       });
//     },

//     /* ---------------- COMPLETED ---------------- */
//     onCompleted: ({ tokenId }) => {
//       if (!tokenId) return;

//       setToken((prev) => {
//         if (!prev || prev._id !== tokenId) return prev;

//         showToast({
//           type: "success",
//           message: `Your token #${prev.tokenNumber} is completed.`,
//         });

//         sessionStorage.removeItem("doctorName");

//         return null;
//       });
//     },

//     /* ---------------- NO SHOW ---------------- */
//     onNoShow: ({ tokenId }) => {
//       if (!tokenId) return;

//       setToken((prev) => {
//         if (!prev || prev._id !== tokenId) return prev;

//         sessionStorage.removeItem("doctorName");

//         return null;
//       });
//     },

//     /* ---------------- QUEUE UPDATE ---------------- */
//     onQueueUpdate: ({
//       tokenId,
//       minMinutes,
//       maxMinutes,
//       patientsAhead,
//     }) => {
//       if (!tokenId) return;

//       setToken((prev) => {
//         if (!prev || prev._id !== tokenId) return prev;

//         return {
//           ...prev,
//           waitingCount:
//             typeof patientsAhead === "number"
//               ? patientsAhead
//               : prev.waitingCount,

//           minMinutes:
//             typeof minMinutes === "number"
//               ? minMinutes
//               : prev.minMinutes,

//           maxMinutes:
//             typeof maxMinutes === "number"
//               ? maxMinutes
//               : prev.maxMinutes,
//         };
//       });
//     },
//   });
// }


import { useAppDispatch } from "@/app/hooks";
import { useTokenSocket } from "./useTokenSocket";

import {
  markTokenCalled,
  markTokenSkipped,
  markTokenCompleted,
  clearToken,
  updateQueuePosition,
} from "../features/queue/queueSlice";

export default function usePatientTokenSocket({
  socketRef,
  token,
  showToast,
}) {
  const dispatch = useAppDispatch();

  useTokenSocket({
    socketRef,
    token,

    /* CALLED */
    onCalled: ({ tokenId, doctorName }) => {
      if (!tokenId) return;

      dispatch(
        markTokenCalled({
          tokenId,
          doctorName,
        })
      );
      

      showToast({
        type: "success",
        message: `Your token is being called by Dr. ${doctorName}.`,
      });
    },

    /* SKIPPED */
    onSkipped: ({ tokenId }) => {
      if (!tokenId) return;

      dispatch(
        markTokenSkipped({
          tokenId,
        })
      );

      showToast({
        type: "error",
        message: "Your token was skipped.",
      });
    },

    /* COMPLETED */
    onCompleted: ({ tokenId }) => {
      if (!tokenId) return;

      dispatch(
        markTokenCompleted({
          tokenId,
        })
      );

      showToast({
        type: "success",
        message: "Your token is completed.",
      });
    },

    /* NO SHOW */
    onNoShow: ({ tokenId }) => {
      if (!tokenId) return;

      dispatch(
        clearToken({
          tokenId,
        })
      );
    },

    /* QUEUE UPDATE */
    onQueueUpdate: ({
      tokenId,
      minMinutes,
      maxMinutes,
      patientsAhead,
    }) => {
      if (!tokenId) return;

      dispatch(
        updateQueuePosition({
          tokenId,
          minMinutes,
          maxMinutes,
          patientsAhead,
        })
      );
    },
  });
}