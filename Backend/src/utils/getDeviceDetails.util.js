export const getDeviceDetails = () => {
  const userAgent = navigator.userAgent;

  let browser = "Unknown Browser";
  let os = "Unknown OS";
  let deviceType = "Desktop";

  /*
   -------------------------
   BROWSER DETECTION
   -------------------------
  */

  if (userAgent.includes("Edg")) {
    browser = "Edge";
  } 
  else if (userAgent.includes("Chrome")) {
    browser = "Chrome";
  } 
  else if (userAgent.includes("Firefox")) {
    browser = "Firefox";
  } 
  else if (
    userAgent.includes("Safari") &&
    !userAgent.includes("Chrome")
  ) {
    browser = "Safari";
  }

  /*
   -------------------------
   OS DETECTION
   -------------------------
  */

  if (userAgent.includes("Windows")) {
    os = "Windows";
  } 
  else if (userAgent.includes("Mac")) {
    os = "macOS";
  } 
  else if (userAgent.includes("Android")) {
    os = "Android";
  } 
  else if (userAgent.includes("iPhone")) {
    os = "iOS";
  } 
  else if (userAgent.includes("Linux")) {
    os = "Linux";
  }

  /*
   -------------------------
   DEVICE TYPE DETECTION
   -------------------------
  */

  if (/Tablet|iPad/i.test(userAgent)) {
    deviceType = "Tablet";
  } 
  else if (/Mobi|Android|iPhone/i.test(userAgent)) {
    deviceType = "Mobile";
  } 
  else {
    deviceType = "Desktop";
  }

  /*
   -------------------------
   FINAL RESULT
   -------------------------
  */

  return {
    userAgent,
    browser,
    os,
    deviceType,
    fullName: `${browser} on ${os} • ${deviceType}`,
  };
};