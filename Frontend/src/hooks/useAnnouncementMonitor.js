import { useEffect, useRef } from "react";
import { useAppSelector } from "@/app/hooks";

import { useAnnouncement } from "./useAnnouncement";

export const useAnnouncementMonitor = () => {
  const token = useAppSelector((state) => state.queue.token);

  const { playAnnouncement } = useAnnouncement();

  // Track previous waitingCount to prevent repeated triggers
  const previousWaitingCountRef = useRef(null);

  // Track previous status to prevent repeated announcements
  const previousStatusRef = useRef(null);

  useEffect(() => {
    const currentWaitingCount = token?.waitingCount;
    const previousWaitingCount = previousWaitingCountRef.current;

    const currentStatus = token?.status;
    const previousStatus = previousStatusRef.current;

    /*
      CASE 1:
      waitingCount changes from > 5 → 5
      Play near-token announcement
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
      Announce only on transition
    */
    const shouldCallAnnounce =
      previousStatus !== "CALLED" &&
      currentStatus === "CALLED";

    // -------------------------------
    // SOFT ALERT → waitingCount = 5
    // -------------------------------
    if (shouldSoftAnnounce) {
      playAnnouncement(
        "Your token is approaching. Please be ready for your consultation."
      );
    }

    // -------------------------------
    // HARD ALERT → waitingCount = 0
    // -------------------------------
    if (shouldHardAnnounce && !shouldCallAnnounce) {
      playAnnouncement(
        `Your consultation is coming up next.
          Please proceed near the ${
          token?.department || "assigned"
        } consultation room and be ready.
          You will be called shortly.`
      );
    }

    // -------------------------------
    // FINAL CALL → status = CALLED
    // -------------------------------
    if (shouldCallAnnounce) {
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
  }, [token?.waitingCount, token?.department, token?.status, playAnnouncement]);
};