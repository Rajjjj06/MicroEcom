import { createClient } from "redis";
import dotenv from "dotenv";

dotenv.config();

const redisClient = createClient({
  url: process.env.REDIS_URL,
});
redisClient.on("error", (err) => console.log("Redis Client Error", err));

await redisClient.connect();
redisClient.on("connect", () => {
  console.log("Redis client connected");
});

export default redisClient;
