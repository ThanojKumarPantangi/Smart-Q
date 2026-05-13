import { Outlet } from "react-router-dom";
import TrustDeviceProvider from "../context/TrustDeviceProvider";
import { useSocket } from "@/hooks/useSocket";
import DisconnectPopup from "@/components/socket/DisconnectPopup";
import ConnectSuccessPopup from "@/components/socket/ConnectSuccessPopup";

const ProtectedLayout = () => {

  const { isConnected, isReconnecting } = useSocket();

  const showDisconnectPopup = !isConnected && isReconnecting;

  return (
    <>
      <Outlet />
      <DisconnectPopup isVisible={showDisconnectPopup} />
      {/* <ConnectSuccessPopup isVisible={isConnected && !isReconnecting} /> */}
      <TrustDeviceProvider />
    </>
  );
};

export default ProtectedLayout;