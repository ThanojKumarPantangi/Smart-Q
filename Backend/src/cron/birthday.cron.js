// import cron from "node-cron";

// import PatientProfile from "../models/patientProfile.model.js";

// import { birthdayQueue } from "../queues/birthday.queue.js";

// export const startBirthdayCron = () => {
//   cron.schedule(
//     "0 8 * * *",
    
//     async () => {
//       try {
//         const today = new Date();

//         const month = String(
//           today.getMonth() + 1
//         ).padStart(2, "0");

//         const day = String(
//           today.getDate()
//         ).padStart(2, "0");

//         // Find only today's birthdays
//         const profiles = await PatientProfile.find({
//           dateOfBirth: {
//             $regex: `-${month}-${day}$`,
//           },
//         });

//         for (const profile of profiles) {
//           // prevent duplicate birthday jobs
//           if ( profile.lastBirthdayWishedYear === today.getFullYear() ) {
//             continue;
//           }

//           await birthdayQueue.add(
//             "birthday-wish",

//             {
//               userId: profile.userId,
//             },

//             {
//               attempts: 3,

//               backoff: {
//                 type: "exponential",
//                 delay: 5000,
//               },

//               removeOnComplete: true,

//               removeOnFail: 100,
//             }
//           );

//         }
//       } catch (error) {
//         console.error("Birthday scheduler failed:",error);
//       }
//     },

//     {
//       timezone: "Asia/Kolkata",
//     }
//   );

//   console.log("Birthday cron started");
// };




import cron from "node-cron";

import User from "../models/user.model.js";
import PatientProfile from "../models/patientProfile.model.js";

import { triggerPushNotification } from "../controllers/notification/pushNotification.controller.js";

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

        const currentYear =
          today.getFullYear();

        const profiles =
          await PatientProfile.find({
            dateOfBirth: {
              $regex: `-${month}-${day}$`,
            },
          });

        console.log(
          `Found ${profiles.length} birthdays today`
        );

        for (const profile of profiles) {
          try {
            // Prevent duplicate wishes
            if (
              profile.lastBirthdayWishedYear ===
              currentYear
            ) {
              continue;
            }

            const user =
              await User.findById(
                profile.userId
              );

            if (!user) {
              continue;
            }

            const result =
              await triggerPushNotification({
                userId: profile.userId,

                title:
                  "Happy Birthday 🎉",

                body: `Happy Birthday ${user.name}! Wishing you good health and happiness from Smart-Q Hospital.`,

                url: "/patient/dashboard",
              });

            // No subscription exists
            if (
              !result.success &&
              result.message ===
                "Push subscription not found"
            ) {
              profile.lastBirthdayWishedYear =
                currentYear;

              await profile.save();

              continue;
            }

            // Temporary failure
            if (!result.success) {
              console.error(
                `Birthday notification failed for ${user._id}:`,
                result.message
              );

              continue;
            }

            // Success
            profile.lastBirthdayWishedYear =
              currentYear;

            await profile.save();

            console.log(
              `Birthday wish sent to ${user.name}`
            );
          } catch (err) {
            console.error(
              `Birthday processing failed for profile ${profile._id}:`,
              err
            );
          }
        }
      } catch (error) {
        console.error(
          "Birthday scheduler failed:",
          error
        );
      }
    },

    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Birthday cron started");
};