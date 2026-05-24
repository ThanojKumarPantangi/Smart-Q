import IORedis from "ioredis";

const redisBullConnection = new IORedis(
  process.env.UPSTASH_REDIS_TCP_URL,
  {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,

    retryStrategy(times) {
      return Math.min(times * 200, 2000);
    },

    reconnectOnError(err) {
      const targetErrors = [
        "READONLY",
        "ECONNRESET",
        "ETIMEDOUT",
      ];

      if (targetErrors.some((e) => err.message.includes(e))) {
        return true;
      }

      return false;
    },

    tls: {},
  }
);

redisBullConnection.on("connect", () => {
  console.log("BullMQ Redis Connected");
});

export default redisBullConnection;