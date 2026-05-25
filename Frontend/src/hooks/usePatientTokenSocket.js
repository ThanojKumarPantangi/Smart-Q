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