import { Worker } from "bullmq";

import redisBullConnection from "../config/redisBull.js";

import User from "../models/user.model.js";
import PatientProfile from "../models/patientProfile.model.js";

import { triggerPushNotification } from "../controllers/notification/pushNotification.controller.js";

const birthdayWorker = new Worker(
  "birthday-notifications",

  async (job) => {
    const { userId } = job.data;

    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    const profile = await PatientProfile.findOne({
      userId,
    });

    if (!profile) {
      throw new Error("Patient profile not found");
    }

    const currentYear = new Date().getFullYear();

    // prevent duplicate processing
    if ( profile.lastBirthdayWishedYear === currentYear ) {
      return;
    }

    const result = await triggerPushNotification({
      userId,

      title: "Happy Birthday 🎉",

      body: `Happy Birthday ${user.name}! Wishing you good health and happiness from Smart-Q Hospital.`,

      url: "/patient/dashboard",
    });

    // ---------------- PERMANENT FAILURE ----------------
    if (!result.success && result.message === "Push subscription not found") {

      // prevent future birthday spam
      profile.lastBirthdayWishedYear = currentYear;

      await profile.save();

      return;
    }

    // ---------------- TEMPORARY FAILURE ----------------
    if (!result.success) {
      throw new Error(result.message);
    }

    // ---------------- SUCCESS ----------------
    profile.lastBirthdayWishedYear =
      currentYear;

    await profile.save();
  },

  {
    connection: redisBullConnection,
  }
);

birthdayWorker.on("completed", (job) => {
  console.log(
    `Birthday job ${job.id} completed`
  );
});

birthdayWorker.on("failed", (job, err) => {
  console.error(
    `Birthday job ${job?.id} failed`,
    err
  );
});