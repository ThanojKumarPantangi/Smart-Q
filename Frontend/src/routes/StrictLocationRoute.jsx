import { Outlet } from "react-router-dom";
import useLocationPermission from "../hooks/useLocationPermission";
import { useEffect,useState } from "react";
import LocationPopup from "../components/Location/LocationPopup";
import { useAuth } from "../hooks/useAuth";

function StrictLocationRoute() {
  const { isAllowed, isLoading, requestLocation } = useLocationPermission();

  const [isClosed, setIsClosed] = useState(false);

  const {user}=useAuth();

  const role=user?.role;

  const isPrivileged = role === "DOCTOR" || role === "ADMIN";

  useEffect(() => {
    if (isPrivileged && !isLoading && isAllowed === null) {
      requestLocation();
    }
  }, [isPrivileged, isLoading, isAllowed,requestLocation]);


  const showPopup =
    isPrivileged && !isLoading && isAllowed === false && !isClosed;

  return (
    <>
      {showPopup && (
        <LocationPopup 
          mode="strict" 
          onAllow={async () => {
            setIsClosed(true)
            const success = await requestLocation();
            if (!success) setIsClosed(false);
          }}

          isAllowed={isAllowed}/>
      )}

      <Outlet />
    </>
  );
}

export default StrictLocationRoute;