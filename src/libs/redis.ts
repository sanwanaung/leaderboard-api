import { createClient } from "redis";
import logger from "../utils/logger.ts";

const REDIS_URL = process.env.REDIS_URL!;

if (!REDIS_URL) {
  throw new Error(`REDIS_URL is required!`);
}

export const redisClient = createClient({
  url: REDIS_URL,
});

redisClient.on("error", (error) => {
  logger.error(`Redis Client Error: ${error}`);
});
