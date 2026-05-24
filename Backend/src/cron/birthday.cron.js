import cron from "node-cron";

import PatientProfile from "../models/patientProfile.model.js";

import { birthdayQueue } from "../queues/birthday.queue.js";

export const startBirthdayCron = () => {
  cron.schedule(
    "0 8 * * *",
    
    async () => {
      try {
        const today = new Date();

        const month = String(
          today.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
          today.getDate()
        ).padStart(2, "0");

        // Find only today's birthdays
        const profiles = await PatientProfile.find({
          dateOfBirth: {
            $regex: `-${month}-${day}$`,
          },
        });

        for (const profile of profiles) {
          // prevent duplicate birthday jobs
          if ( profile.lastBirthdayWishedYear === today.getFullYear() ) {
            continue;
          }

          await birthdayQueue.add(
            "birthday-wish",

            {
              userId: profile.userId,
            },

            {
              attempts: 3,

              backoff: {
                type: "exponential",
                delay: 5000,
              },

              removeOnComplete: true,

              removeOnFail: 100,
            }
          );

        }
      } catch (error) {
        console.error("Birthday scheduler failed:",error);
      }
    },

    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Birthday cron started");
};