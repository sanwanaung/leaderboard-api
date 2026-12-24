import dotenv from "dotenv";
dotenv.config();
import { runner } from "node-pg-migrate";
import logger from "../utils/logger.ts";

export async function runMigrations(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required!");
  }

  try {
    const migrations = await runner({
      databaseUrl,
      dir: "dist/migrations",
      migrationsTable: "pgmigrations",
      direction: "up",
      checkOrder: true,
      singleTransaction: true,
      verbose: true,
    });

    logger.info(`Database migrations completed: ${migrations.length}`);
  } catch (error) {
    logger.error("Database migration failed!");
    throw error;
  }
}

runMigrations().catch((error) => {
  logger.error(`Migration execution failed: ${error}`);
  process.exitCode = 1;
});
