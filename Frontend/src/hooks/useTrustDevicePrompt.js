import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export const useTrustDevicePrompt = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [open, setOpen] = useState(() => {
    return Boolean(
      location.state?.shouldAskTrustDevice ||
        localStorage.getItem("trustDevicePrompt") === "true"
    );
  });

  useEffect(() => {
    const shouldOpen = Boolean(
      location.state?.shouldAskTrustDevice ||
        localStorage.getItem("trustDevicePrompt") === "true"
    );
    if (shouldOpen) {
      setOpen(true);
    }
  }, [location.state]);

  useEffect(() => {
    if (!open) return;

    localStorage.removeItem("trustDevicePrompt");
    if (location.state?.shouldAskTrustDevice) {
      navigate(location.pathname + location.search, {
        replace: true,
        state: {},
      });
    }
  }, [open, location.pathname, location.search, location.state, navigate]);

  return { open, setOpen };
};