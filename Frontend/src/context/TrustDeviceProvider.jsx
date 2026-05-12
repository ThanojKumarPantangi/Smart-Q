import TrustDeviceModal from "../components/TrustModal/TrustDeviceModal.jsx";
import { useTrustDevicePrompt } from "../hooks/useTrustDevicePrompt";
import api from "../api/axios.js";
import { getTrustedDeviceInfoApi } from "../api/session.api.js"
import { showToast } from "../utils/toastBus.js";
import {useAuth} from "../hooks/useAuth.js";
import { useState,useEffect } from "react";

const TrustDeviceProvider = () => {
  const { open, setOpen } = useTrustDevicePrompt();
  const {user}=useAuth();
  const [loading,setLoading]=useState(false);
  const [trustedDeviceInfo,setTrustedDeviceInfo]=useState({
    activeTrustedDevices:0,
    maxTrustedDevices:0,
    durationLabel:""
  });
  
  const handleTrust = async () => {
    showToast({
      type: "info",
      message:"Marking as trusted...",
    });
    try {
      setLoading(true);
      const res=await api.post("/api/auth/device/trust");
      showToast({
        type: "success",
        message: res?.data?.message || "Successfully marked as trusted.",
      })
      setOpen(false);
    } catch (err) {
        showToast({
          type: "error",
          message:
            err?.response?.data?.message ||
            "Failed to mark as trusted.",
        });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchTrustedDeviceInfo = async () => {
      try {
        const res = await getTrustedDeviceInfoApi();
        setTrustedDeviceInfo(res.data.data);
          /*
            response:
            {
              activeTrustedDevices: 2,
              maxTrustedDevices: 3,
              durationLabel: "30 days"
            }
          */
      } catch (e) {
        // ignore error 
      }
    };

    fetchTrustedDeviceInfo();
  }, []);

  return (
    <TrustDeviceModal
      isOpen={open}
      onClose={() => setOpen(false)}
      onConfirm={handleTrust}
      loading={loading}
      role={user?.role}
      trustedDeviceInfo={trustedDeviceInfo}
    />
  );
};

export default TrustDeviceProvider;