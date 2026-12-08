import { useEffect, useState, useRef, useCallback } from "react";

const LOCATION_REFRESH_INTERVAL = 3 * 60 * 1000; // 3 minutes
const LOCATION_CACHE_VALIDITY = 5 * 60 * 1000; // 5 minutes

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

  const [isAllowed, setIsAllowed] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const locationRequestRef = useRef(false);

  const checkPermissionState = async () => {
    if (!navigator.permissions) return "unknown";

    try {
      const result = await navigator.permissions.query({
        name: "geolocation",
      });

      return result.state;
    } catch {
      return "unknown";
    }
  };

  const requestLocation = useCallback(() => {
    if (locationRequestRef.current) {
      return Promise.resolve(false);
    }

    locationRequestRef.current = true;

    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        locationRequestRef.current = false;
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

          localStorage.setItem(
            "userLocation",
            JSON.stringify(newLocation)
          );

          locationRequestRef.current = false;
          resolve(true);
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setIsAllowed(false);
          }

          locationRequestRef.current = false;
          resolve(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  }, []);

  const refreshIfStale = useCallback(async () => {
    const saved = localStorage.getItem("userLocation");

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        const age = Date.now() - parsed.timestamp;

        if (age < LOCATION_REFRESH_INTERVAL) {
          return;
        }
      } catch {
        // ignore corrupted cache
      }
    }

    await requestLocation();
  }, [requestLocation]);

  // Initial permission + location loading
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const permissionState = await checkPermissionState();

      if (!mounted) return;

      if (permissionState === "granted") {
        setIsAllowed(true);

        const saved = localStorage.getItem("userLocation");

        if (saved) {
          try {
            const parsed = JSON.parse(saved);

            const age = Date.now() - parsed.timestamp;

            if (age < LOCATION_CACHE_VALIDITY) {
              setLocation(parsed);
              setIsLoading(false);
              return;
            }
          } catch {
            // ignore invalid cache
          }
        }

        await requestLocation();
      } else if (permissionState === "denied") {
        setIsAllowed(false);
      } else {
        setIsAllowed(null);
      }

      setIsLoading(false);
    };

    init();

    return () => {
      mounted = false;
    };
  }, [requestLocation]);

  // Refresh every 3 minutes
  useEffect(() => {
    if (isAllowed !== true) return;

    const intervalId = setInterval(() => {
      refreshIfStale();
    }, LOCATION_REFRESH_INTERVAL);

    return () => clearInterval(intervalId);
  }, [isAllowed, refreshIfStale]);

  // Refresh when user returns to app
  useEffect(() => {
    if (isAllowed !== true) return;

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refreshIfStale();
      }
    };

    const handleFocus = () => {
      refreshIfStale();
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    window.addEventListener("focus", handleFocus);

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, [isAllowed, refreshIfStale]);

  return {
    location,
    isAllowed,
    isLoading,
    requestLocation,
    refreshIfStale,
  };
}