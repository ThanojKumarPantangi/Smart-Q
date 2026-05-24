import { Queue } from "bullmq";
import redisBullConnection from "../config/redisBull.js";

export const birthdayQueue = new Queue(
  "birthday-notifications",
  {
    connection: redisBullConnection,

    streams: {
      events: {
        maxLen: 100,
      },
    },
  }
);