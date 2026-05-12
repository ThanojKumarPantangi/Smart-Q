import { useLocation } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

export const useTrustDevicePrompt = () => {
  const location = useLocation();

  const initialOpen = useMemo(() => {
    return (
      location.state?.shouldAskTrustDevice ||
      localStorage.getItem("trustDevicePrompt") === "true"
    );
  }, [location.state]);

  const [open, setOpen] = useState(initialOpen);

  useEffect(() => {
    if (!open) return;

    localStorage.removeItem("trustDevicePrompt");
    window.history.replaceState({}, document.title);
  }, [open]);

  return { open, setOpen };
};