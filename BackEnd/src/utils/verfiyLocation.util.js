import * as turf from "@turf/turf";

function verifyBothLocations(gpsLocation, ipLocation) {
  if(!gpsLocation || !ipLocation){
    return {
      status: "success",
      isInsideGeofence: true,
      isLocationConsistent: false,
      distance: null,
      suspicious: true,
      reason: "IP location unavailable"
    };
  }  
  // 1. Create points
  const gpsPoint = turf.point([gpsLocation.lng, gpsLocation.lat]);
  const ipPoint = turf.point([ipLocation.lng, ipLocation.lat]);

  // 2. Distance
  const distance = turf.distance(gpsPoint, ipPoint, { units: "kilometers" });

  const SAFE_DISTANCE_KM = 30;   
  const HARD_LIMIT_KM = 80;     

  let isLocationConsistent = true;
  let suspicious = false;
  let status = "success";

  if (distance > HARD_LIMIT_KM) {
    status = "fail";         
    isLocationConsistent = false;
  } else if (distance > SAFE_DISTANCE_KM) {
    suspicious = true;        
    isLocationConsistent = false;
  }

  // 3. Final decision
  return {
    status,
    isInsideGeofence: gpsLocation.isInsideGeofence,
    isLocationConsistent,
    distance,
    suspicious,
    ipCity: ipLocation.city,
    ipRegion: ipLocation.region
  };
}

export default verifyBothLocations;