import { useEffect, useState } from "react";

export default function useLocationPermission() {
  const [location, setLocation] = useState(() => {
    const saved = localStorage.getItem("userLocation");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const [isAllowed, setIsAllowed] = useState(null); // null = prompt
  const [isLoading, setIsLoading] = useState(true);

  const checkPermissionState = async () => {
    if (!navigator.permissions) return "unknown";

    try {
      const result = await navigator.permissions.query({
        name: "geolocation",
      });
      return result.state; // granted | prompt | denied
    } catch {
      return "unknown";
    }
  };

  const requestLocation = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setIsAllowed(false);
        resolve(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: Date.now(),
          };

          setLocation(newLocation);
          setIsAllowed(true);
          localStorage.setItem("userLocation", JSON.stringify(newLocation));

          resolve(true);
        },
        (error) => {
          if (error.code === 1) {
            setIsAllowed(false); // denied
          }
          resolve(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
        }
      );
    });
  };

  // Initial permission check
  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      const state = await checkPermissionState();
      if (!isMounted) return;

      if (state === "granted") {
        setIsAllowed(true);

        // use cached location if fresh
        if (
          location &&
          Date.now() - location.timestamp < 5 * 60 * 1000
        ) {
          setIsLoading(false);
          return;
        }

        await requestLocation();
      } else if (state === "denied") {
        setIsAllowed(false);
      } else {
        setIsAllowed(null); // prompt
      }

      setIsLoading(false);
    };

    init();

    return () => {
      isMounted = false;
    };
  }, []);

  // AUTO REFRESH 
  useEffect(() => {
    if (isAllowed !== true) return;

    const interval = setInterval(() => {
      requestLocation().catch(() => {});
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [isAllowed]);

  return {
    location,
    isAllowed, // true | false | null
    isLoading,
    requestLocation,
  };
}