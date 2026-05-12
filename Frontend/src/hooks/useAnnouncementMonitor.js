import { useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";

import {
  pause,
  setVolume,
  setPlaybackLocked,
  resetPlayer,
} from "@/features/player/playerSlice";

import { useAnnouncement } from "./useAnnouncement";

export const useAnnouncementMonitor = () => {
  const dispatch = useAppDispatch();

  const token = useAppSelector((state) => state.queue.token);
  const isPlaying = useAppSelector((state) => state.player.isPlaying);
  const currentVolume = useAppSelector((state) => state.player.volume);

  const { playAnnouncement } = useAnnouncement();

  // Track previous waitingCount to prevent repeated triggers
  const previousWaitingCountRef = useRef(null);

  // Store original volume before lowering
  const originalVolumeRef = useRef(currentVolume);

  useEffect(() => {
    const currentWaitingCount = token?.waitingCount;

    const previousWaitingCount = previousWaitingCountRef.current;

    /*
      CASE 1:
      waitingCount changes from > 5 → 5
      Lower music volume + play near-token announcement
    */
    const shouldSoftAnnounce =
      previousWaitingCount > 5 &&
      currentWaitingCount === 5;

    /*
      CASE 2:
      waitingCount changes from > 0 → 0
      Pause music + final doctor-ready announcement
    */
    const shouldHardAnnounce =
      previousWaitingCount > 0 &&
      currentWaitingCount === 0;

    /*
      CASE 3:
      token status changes to "CALLED"
      Fully reset player and unlock playback
    */  
    const shouldResetPlayer =
      token?.status === "CALLED";

    // -------------------------------
    // SOFT ALERT → waitingCount = 5
    // -------------------------------
    if (shouldSoftAnnounce) {
      if (isPlaying) {
        // Save original volume
        originalVolumeRef.current = currentVolume;

        // Lower music temporarily
        dispatch(setVolume(0.2));
      }

      playAnnouncement(
        "Your token is approaching. Please be ready for your consultation.",
        {
          onEnd: () => {
            // Restore original volume after voice ends
            if (isPlaying) {
              dispatch(setVolume(originalVolumeRef.current));
            }
          },
        }
      );
    }

    // -------------------------------
    // HARD ALERT → waitingCount = 0
    // -------------------------------
    if (shouldHardAnnounce) {
      dispatch(setPlaybackLocked(true));
      if (isPlaying) {
        dispatch(pause());
      }

      playAnnouncement(
        `Doctor is ready for your consultation.
        Please proceed to ${
          token?.department || "your assigned"
        } consultation room.
        Music playback has been paused automatically.`
      );
    }

    // -------------------------------
    // RESET PLAYER
    // -------------------------------
    if (shouldResetPlayer) {
      dispatch(resetPlayer());
    }

    // Update previous value
    previousWaitingCountRef.current = currentWaitingCount;
  }, [ token?.waitingCount,token?.department,token?.status,isPlaying,currentVolume,dispatch,playAnnouncement,]);
};