import express, { type Router } from "express";
import { authMiddleware } from "../../../middlewares/auth.middleware.ts";
import { validateResourceMiddleware } from "../../../middlewares/validation.middleware.ts";
import {
  gameLeaderboardSchema,
  globalLeaderboardSchema,
  myGameLeaderboardSchema,
  myGlobalLeaderboardSchema,
} from "../schemas/leaderboard.schema.ts";
import {
  getGameLeaderboardHandler,
  getGlobalLeaderboardHandler,
  getMyGameLeaderboardHandler,
  getMyGlobalLeaderboardHandler,
} from "../handlers/leaderboard.handler.ts";

export const leaderboardRoute: Router = express.Router();

leaderboardRoute.get(
  "/global",
  validateResourceMiddleware(globalLeaderboardSchema),
  getGlobalLeaderboardHandler,
);

leaderboardRoute.get(
  "/games/:gameId",
  validateResourceMiddleware(gameLeaderboardSchema),
  getGameLeaderboardHandler,
);

leaderboardRoute.get(
  "/me",
  authMiddleware,
  validateResourceMiddleware(myGlobalLeaderboardSchema),
  getMyGlobalLeaderboardHandler,
);

leaderboardRoute.get(
  "/games/:gameId/me",
  authMiddleware,
  validateResourceMiddleware(myGameLeaderboardSchema),
  getMyGameLeaderboardHandler,
);
