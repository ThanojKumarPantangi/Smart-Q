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

  // Track previous status to prevent repeated resetPlayer()
  const previousStatusRef = useRef(null);

  // Store original volume before lowering
  const originalVolumeRef = useRef(currentVolume);

  useEffect(() => {
    const currentWaitingCount = token?.waitingCount;
    const previousWaitingCount = previousWaitingCountRef.current;

    const currentStatus = token?.status;
    const previousStatus = previousStatusRef.current;

    /*
      CASE 1:
      waitingCount changes from > 5 → 5
      Lower music volume + play near-token announcement
      Only if music is already playing
    */
    const shouldSoftAnnounce =
      previousWaitingCount > 5 &&
      currentWaitingCount === 5;

    /*
      CASE 2:
      waitingCount becomes 0

      Handles:
      - > 0 → 0
      - null → 0 (first patient case)

      Prevents:
      - 0 → 0 repeated announcements
    */
    const shouldHardAnnounce =
      currentWaitingCount === 0 &&
      previousWaitingCount !== 0;

    /*
      CASE 3:
      token status changes to "CALLED"
      Reset only on transition
    */
    const shouldResetPlayer =
      previousStatus !== "CALLED" &&
      currentStatus === "CALLED";

    // -------------------------------
    // SOFT ALERT → waitingCount = 5
    // -------------------------------
    if (shouldSoftAnnounce && isPlaying) {
      // Save original volume
      originalVolumeRef.current = currentVolume;

      // Lower music temporarily
      dispatch(setVolume(0.2));

      playAnnouncement(
        "Your token is approaching. Please be ready for your consultation.",
        {
          onEnd: () => {
            // Restore original volume after announcement ends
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
    if (shouldHardAnnounce && !shouldResetPlayer) {
      dispatch(setPlaybackLocked(true));

      if (isPlaying) {
        dispatch(pause());

        playAnnouncement(
          `Your consultation is coming up next.
            Please proceed near the ${
            token?.department || "assigned"
          } consultation room and be ready.
            Music playback has been paused automatically.
            You will be called shortly.`
        );

      } else {

        playAnnouncement(
          `Your consultation is coming up next.
            Please proceed near the ${
            token?.department || "assigned"
          } consultation room and be ready.
            You will be called shortly.`
        );
        
      }
    }

    // -------------------------------
    // FINAL CALL → status = CALLED
    // -------------------------------
    if (shouldResetPlayer) {
      dispatch(resetPlayer());

      playAnnouncement(
        `Your token has been called.
          Please proceed to the ${
          token?.department || "assigned"
        } consultation room now.
          The doctor is ready for your consultation.`
      );
    }

    // Update refs AFTER logic runs
    previousWaitingCountRef.current = currentWaitingCount;
    previousStatusRef.current = currentStatus;
  }, [
    token?.waitingCount,
    token?.department,
    token?.status,
    isPlaying,
    currentVolume,
    dispatch,
    playAnnouncement,
  ]);
};