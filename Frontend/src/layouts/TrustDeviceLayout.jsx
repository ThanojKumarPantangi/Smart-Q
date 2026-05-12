import { Outlet } from "react-router-dom";
import TrustDeviceProvider from "../context/TrustDeviceProvider";

const ProtectedLayout = () => {
  return (
    <>
      <Outlet />
      <TrustDeviceProvider />
    </>
  );
};

export default ProtectedLayout;