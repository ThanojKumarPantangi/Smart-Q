import * as turf from "@turf/turf";

// - If distance is too large (>80km), block access
// - If distance is moderately different (>30km), mark as suspicious and block
// - If locations are close enough, allow access
// This helps prevent location spoofing, VPN misuse, and fake check-ins.

function verifyBothLocations(gpsLocation, ipLocation) {
  if (!gpsLocation || !ipLocation) {
    const error = new Error("IP location unavailable");

    error.code = "LOCATION_VERIFICATION_FAILED";
    error.status = 403;

    throw error;
  }

  // 1. Create points
  const gpsPoint = turf.point([gpsLocation.lng, gpsLocation.lat]);
  const ipPoint = turf.point([ipLocation.lng, ipLocation.lat]);

  // 2. Distance
  const distance = turf.distance(gpsPoint, ipPoint, {
    units: "kilometers",
  });

  const SAFE_DISTANCE_KM = 30;
  const HARD_LIMIT_KM = 80;

  let isLocationConsistent = true;

  if (distance > HARD_LIMIT_KM) {
    const error = new Error("Location verification failed");

    error.code = "LOCATION_VERIFICATION_FAILED";
    error.status = 403;
    error.details = {
      distance,
      ipCity: ipLocation.city,
      ipRegion: ipLocation.region,
    };

    throw error;
  }

  if (distance > SAFE_DISTANCE_KM) {
    const error = new Error(
      "Suspicious location detected (GPS/IP mismatch)"
    );

    error.code = "SUSPICIOUS_LOCATION";
    error.status = 403;
    error.details = {
      distance,
      ipCity: ipLocation.city,
      ipRegion: ipLocation.region,
    };

    throw error;
  }

  return {
    status: "success",
    isInsideGeofence: gpsLocation.isInsideGeofence,
    isLocationConsistent,
    distance,
    suspicious: false,
    ipCity: ipLocation.city,
    ipRegion: ipLocation.region,
  };
}

export default verifyBothLocations;