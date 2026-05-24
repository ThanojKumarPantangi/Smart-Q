import redis from "./config/redisClient.js";

await redis.flushall();

console.log("Redis cleared");