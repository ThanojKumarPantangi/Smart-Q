import axios from "axios";
import { showToast } from "../utils/toastBus";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

/* ---------- GLOBAL STATE ---------- */
let refreshPromise = null;
let failedQueue = [];

/* ---------- PROCESS QUEUE ---------- */
const processQueue = (error) => {
  failedQueue.forEach((p) => {
    if (error) {
      p.reject(error);
    } else {
      p.resolve();
    }
  });
  failedQueue = [];
};

/* ---------- INTERCEPTOR ---------- */

api.interceptors.request.use(
  (config) => {
    let location = JSON.parse(localStorage.getItem("userLocation"));
    const  role= JSON.parse(localStorage.getItem("user"));

    const isPrivileged = role === "ADMIN" || role === "DOCTOR";

    const sensitiveEndpoints = [
      "/api/queue/doctor",
      "/api/consultations/start",
      "/api/admin",
      "/api/visits/patient",
      "/api/templates",
      "/api/analytics",
      "/api/queue/dashboard/queue-summary",
      "/api/auth/admin/reset-mfa"
    ];

    const publicEndpoints = [
      "/api/auth/login",
      "/api/auth/refresh",
      "/api/auth/logout",
      "/api/auth/signup",
      "/api/auth/doctor-signup",
      "/api/auth/forgot",
      "/api/auth/reset",
      "/api/auth/verify-mfa",
      "/api/auth/setup-mfa",
      "/api/auth/verify-otp",
    ];

    const isSensitive = sensitiveEndpoints.some((url) =>
      config.url.includes(url)
    );

    const isPublicRoute = publicEndpoints.some((url) =>
      config.url.includes(url)
    );

    let lat,lang,time;

    if(location){
      lat = location.lat;
      lang = location.lng;
      time = location.timestamp;
    }

    if(!lat || !lang || !time){
      lat = "false";
      lang = "false";
      time = "false";
    }

    // CASE 1: LOGIN (attach if available)
    if (config.url.includes("/api/auth/login")) {
      config.headers["x-user-loc"] = "true";
      config.headers["x-user-lat"] = lat;
      config.headers["x-user-lng"] = lang;
      config.headers["x-user-time"] = time;
      return config;
    }

    // CASE 2: Protected + Sensitive + Privileged
    if (
      !isPublicRoute &&
      isPrivileged &&
      isSensitive
    ) {
      config.headers["x-user-loc"] = "true";
      config.headers["x-user-lat"] = lat;
      config.headers["x-user-lng"] = lang;
      config.headers["x-user-time"] = time;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ---------- RESPONSE INTERCEPTOR ---------- */
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    /* ---------- NETWORK ERROR ---------- */
    if (!error.response) {
      showToast({
        type: "error",
        message: "Network error. Please check your connection.",
      });
      return Promise.reject(error);
    }

    const status = error.response.status;
    const code = error.response.data?.code;
    const url = originalRequest?.url || "";

    const isAuthEndpoint =
      url.includes("/api/auth/login") ||
      url.includes("/api/auth/refresh") ||
      url.includes("/api/auth/logout") ||
      url.includes("/api/auth/signup") ||
      url.includes("/api/auth/doctor-signup") ||
      url.includes("/api/auth/me") ||
      url.includes("/_vercel/speed-insights/");

    const isAuthInitialized = localStorage.getItem("isAuthInitialized") === "true";

    /* ---------- SHOULD REFRESH ---------- */
    const shouldRefresh =
      status === 401 &&
      code === "TOKEN_EXPIRED" &&
      !originalRequest._retry &&
      !isAuthEndpoint &&
      isAuthInitialized;

    const currentPath = window.location.pathname;
    const publicPages = [
      "/",
      "/login",
      "/signup",
      "/doctor-signup",
      "/forgot",
      "/reset",
      "/forgot-password",
      "/reset-password",
      "/verify-mfa",
      "/setup-mfa",
      "/verify-otp"
    ];

    const isPublicPage = publicPages.includes(currentPath) ||
      currentPath.startsWith("/reset") ||
      currentPath.startsWith("/forgot");

    if (shouldRefresh && !isPublicPage) {
      // mark retry early to avoid loops
      originalRequest._retry = true;

      /* ---------- CREATE SINGLE REFRESH PROMISE ---------- */
      if (!refreshPromise) {
        refreshPromise = api
          .post("/api/auth/refresh")
          .then(() => {
            processQueue(null);
          })
          .catch(async (refreshError) => {
            processQueue(refreshError);

            try {
              await api.post("/api/auth/logout");
            } catch {
              // ignore
            }

            showToast({
              type: "error",
              message: "Session expired. Please login again.",
            });

            localStorage.removeItem("isAuthInitialized");
            window.location.href = "/login";

            throw refreshError;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      /* ---------- QUEUE REQUEST ---------- */
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: () => resolve(api(originalRequest)),
          reject,
        });
      });
    }

    /* ---------- NORMAL 401 HANDLING ---------- */

    const requestUrl = originalRequest?.url || "";

    const isVercelInsights =
      requestUrl.includes("/_vercel/speed-insights/") ||
      requestUrl.includes("vitals.vercel-insights.com");

    if (!isPublicPage && !isVercelInsights && status === 401) {
      localStorage.removeItem("isAuthInitialized");
      window.location.href = "/login";
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;