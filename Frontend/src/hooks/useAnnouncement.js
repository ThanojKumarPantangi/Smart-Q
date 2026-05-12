import { useCallback } from "react";

export const useAnnouncement = () => {
  const stopAnnouncement = useCallback(() => {
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
  }, []);

  const playAnnouncement = useCallback((message) => {
    if (!message) return;

    // Stop previous announcement before speaking new one
    stopAnnouncement();

    const utterance = new SpeechSynthesisUtterance(message);

    // Calm professional hospital-style voice settings
    utterance.rate = 0.9;   // slightly slower
    utterance.pitch = 1;    // normal pitch
    utterance.volume = 1;   // full volume

    // Try to use a better English voice if available
    const voices = window.speechSynthesis.getVoices();

    const preferredVoice = voices.find(
      (voice) =>
        voice.lang.toLowerCase().includes("en") &&
        voice.name.toLowerCase().includes("female")
    );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onerror = (err) => {
      console.error("Announcement speech failed:", err);
    };

    window.speechSynthesis.speak(utterance);
  }, [stopAnnouncement]);

  return {
    playAnnouncement,
    stopAnnouncement,
  };
};