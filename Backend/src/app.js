import express from "express";
import sanitize from "mongo-sanitize";
import cookieParser from "cookie-parser";
import cors from "cors";
import redis  from "./config/redisClient.js";

import authRoutes from "./routes/auth/auth.routes.js";
import queueRoutes from "./routes/queue/queue.routes.js";
import visitRoutes from "./routes/visit/visit.routes.js";
import reportRoutes from "./routes/visit/report.route.js";
import adminRoutes from "./routes/user/admin.routes.js";
import otpRoutes from "./routes/auth/otp.routes.js";
import analyticsRoutes from "./routes/analytics/analytics.routes.js";
import tvRoutes from "./routes/tv/tv.routes.js";
import departmentRoutes from "./routes/department/department.route.js";
import doctorRoutes from "./routes/user/doctorProfile.routes.js";
import messageRoutes from "./routes/message/message.routes.js";
import sessionRoutes from "./routes/auth/session.routes.js";
import userRoutes from "./routes/user/user.routes.js";
import patientProfileRoutes from "./routes/user/patientProfile.routes.js";
import medicineRoutes from "./routes/medicines/medicine.routes.js";
import templateRoutes from "./routes/medicines/template.routes.js";
import pharmacyRoutes from "./routes/medicines/pharmacy.routes.js"
// import consultationRoutes from "./routes/consultation/consultation.routes.js";
import turnRoutes from "./routes/auth/turn.routes.js";
import lyricRoutes from "./routes/audio/lyric.routes.js";
import audioRoutes from "./routes/audio/audio.routes.js";
import searchRoutes from "./routes/audio/search.routes.js";
import recentRoutes from "./routes/audio/recent.routes.js";
import playlistRoutes from "./routes/audio/playlist.routes.js";
import artistRoutes from "./routes/audio/artist.routes.js";
import pushSubscriptionRoutes from "./routes/notification/pushSubscription.routes.js";

import {globalLimiter} from "./middlewares/rateLimiter.middleware.js";

const app = express();

app.set("trust proxy", 1);
/* ------------------ Core middleware ------------------ */
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

/* ------------------ Health check ------------------ */
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

/* ------------------ Security: Mongo sanitize ------------------ */
app.use((req, res, next) => {
  if (req.body) {
    Object.assign(req.body, sanitize(req.body));
  }
  if (req.query) {
    Object.assign(req.query, sanitize(req.query));
  }
  if (req.params) {
    Object.assign(req.params, sanitize(req.params));
  }
  next();
});

/* ------------------ Routes ------------------ */
app.use("/api/auth",authRoutes);
app.use("/api/queue",globalLimiter,queueRoutes);
app.use("/api/visits",globalLimiter, visitRoutes);
app.use("/api/reports",globalLimiter, reportRoutes)
app.use("/api/admin",globalLimiter, adminRoutes);
app.use("/api/otp", globalLimiter,otpRoutes);
app.use("/api/analytics",globalLimiter, analyticsRoutes);
app.use("/api/tv",globalLimiter, tvRoutes);
app.use("/api/departments",globalLimiter, departmentRoutes);
app.use("/api/doctorProfile",globalLimiter, doctorRoutes);
app.use("/api/messages",globalLimiter, messageRoutes);
app.use("/api/sessions",globalLimiter, sessionRoutes);
app.use("/api/users",globalLimiter,userRoutes);
app.use("/api/patient-profile",globalLimiter, patientProfileRoutes);
app.use("/api/medicines",globalLimiter, medicineRoutes);
app.use("/api/templates",globalLimiter, templateRoutes);
app.use("/api/pharmacy",globalLimiter, pharmacyRoutes);
// app.use("/api/consultations",globalLimiter, consultationRoutes);
app.use("/api/turn-credentials",globalLimiter, turnRoutes);

// Audio Routes
app.use("/api/lyrics",globalLimiter,lyricRoutes);
app.use("/api/audio",globalLimiter,audioRoutes);
app.use("/api/search",globalLimiter,searchRoutes);
app.use("/api/recent",globalLimiter,recentRoutes);
app.use("/api/playlist",globalLimiter,playlistRoutes);
app.use("/api/artist",globalLimiter,artistRoutes);

app.use("/api/push",globalLimiter, pushSubscriptionRoutes);


// REDIS CONNECTION CHECK

// (async () => {
//   try {
//     await redis.set("healthcheck", "ok");
//     console.log("Redis Connected");
//   } catch (err) {
//     console.error("Redis Connection Failed", err);
//   }
// })();


export default app;