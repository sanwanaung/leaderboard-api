import dotenv from "dotenv";
dotenv.config();
import { type Server, createServer } from "node:http";
import app from "./app/app.ts";
import logger from "./utils/logger.ts";
import { pool } from "./libs/pg.ts";
import { redisClient } from "./libs/redis.ts";
import { rebuildLeaderboardsFromPostgres } from "./modules/leaderboard/services/leaderboard.service.ts";

const PORT = Number(process.env.PORT);

if (!PORT || !Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("A valid port enviroment variable is required!");
}

let server: Server | undefined;
let shuttingDown = false;

async function shutdown(reason: string, exitCode: number = 0): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.error(`Shutting Down: ${reason}`);

  const forceShutDownTimer = setTimeout(() => {
    logger.error(`Graceful shutdown is timeout. Forcing exit!`);
    server?.closeAllConnections();
    process.exit(1);
  }, 20_000);

  try {
    const tasks: Promise<unknown>[] = [];

    if (server?.listening) {
      tasks.push(
        new Promise<void>((resolve, reject) => {
          server?.close((error) => {
            if (error) reject(error);
            else resolve();
          });
        }),
      );
    }

    tasks.push(
      pool.end().then(() => {
        logger.info("PostgreSQL connection pool closed successfully!");
      }),
    );
    if (redisClient.isOpen) {
      tasks.push(
        redisClient.quit().then(() => {
          logger.info("Redis client closed successfully!");
        }),
      );
    }

    const results = await Promise.allSettled(tasks);

    for (const result of results) {
      if (result.status === "rejected") {
        logger.error(`Shutdown Error: ${result.reason}`);
        exitCode = 1;
      }
    }
  } finally {
    clearTimeout(forceShutDownTimer);
    process.exitCode = exitCode;
    logger.info(`ShutDown Complete!`);
  }
}

async function startServer(): Promise<void> {
  try {
    await pool.query("SELECT 1");
    logger.info("Database is connected successfully!");

    await redisClient.connect();
    logger.info(`Redis client is connected successfully!`);

    await rebuildLeaderboardsFromPostgres();
    logger.info("Leaderboards synchronized from PostgreSQL!");

    server = createServer(app);

    server.on("error", (error) => {
      logger.error(`HTTP Server Error: ${error.message}`);
    });

    server.listen(PORT, "0.0.0.0", () => {
      logger.info(`Server is running on port: ${PORT}`);
    });
  } catch (error) {
    logger.error(`Application startup failed: ${JSON.stringify(error)}`);
    await shutdown("Application startup failed", 1);
  }
}

process.on("SIGINT", () => {
  void shutdown("Received SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("Received SIGTERM");
});

process.on("uncaughtException", (error) => {
  logger.error(`Uncaught Exception: ${error.stack ?? error.message}`);
  void shutdown("Uncaught expection", 1);
});

process.on("unhandledRejection", (reason) => {
  logger.error(`Unhandled Rejection: ${String(reason)}`);
  void shutdown("Unhandled promise rejection", 1);
});

void startServer();
