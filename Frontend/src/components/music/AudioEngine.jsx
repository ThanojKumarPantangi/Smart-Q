import useAudio from "@/hooks/useAudio";
import {useAnnouncementMonitor} from "../../hooks/useAnnouncementMonitor";

export default function AudioEngine() {
  useAudio();
  useAnnouncementMonitor();
  return null;
}