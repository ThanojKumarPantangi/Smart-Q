import { Outlet } from "react-router-dom";
import TrustDeviceProvider from "../context/TrustDeviceProvider";
import { useSocket } from "@/hooks/useSocket";
import DisconnectPopup from "@/components/socket/DisconnectPopup";
import ConnectSuccessPopup from "@/components/socket/ConnectSuccessPopup";

const ProtectedLayout = () => {
  const {
    showDisconnectPopup,
    showReconnectSuccessPopup,
  } = useSocket();

  return (
    <>
      <Outlet />
      <DisconnectPopup
        isVisible={showDisconnectPopup}
      />
      <ConnectSuccessPopup
        isVisible={showReconnectSuccessPopup}
      />
      <TrustDeviceProvider />
    </>
  );
};

export default ProtectedLayout;