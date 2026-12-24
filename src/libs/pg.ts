import dotenv from "dotenv";
dotenv.config();
import { Pool } from "pg";
import logger from "../utils/logger.ts";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  logger.error("DATABASE_URL is required!");
  throw new Error("DATABASE_URL is required!");
}

export const pool = new Pool({
  connectionString,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 2_000,
  maxLifetimeSeconds: 60,
});

pool.on("error", (error) => {
  logger.error(`Unexpected PostgreSQL pool error: ${error.message}`);
});
