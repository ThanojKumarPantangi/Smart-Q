import IORedis from "ioredis";

const redisBullConnection = new IORedis(
  process.env.UPSTASH_REDIS_TCP_URL,
  {
    maxRetriesPerRequest: null,
    tls: {},
  }
);

redisBullConnection.on("connect", () => {
  console.log("BullMQ Redis Connected");
});

redisBullConnection.on("error", (err) => {
  console.error("BullMQ Redis Error:", err);
});

export default redisBullConnection;