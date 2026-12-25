import express, { type Router } from "express";
import { validateResourceMiddleware } from "../../../middlewares/validation.middleware.ts";
import { authMiddleware } from "../../../middlewares/auth.middleware.ts";
import {
  createGameSchema,
  deleteGame,
  editGame,
} from "../schemas/game.schema.ts";
import {
  createGameHandler,
  deleteGameHandler,
  editGameHandler,
} from "../handlers/game.handler.ts";

export const gameRoute: Router = express.Router();

gameRoute.post(
  "/",
  authMiddleware,
  validateResourceMiddleware(createGameSchema),
  createGameHandler,
);

gameRoute.patch(
  "/:id",
  authMiddleware,
  validateResourceMiddleware(editGame),
  editGameHandler,
);

gameRoute.delete(
  "/:id",
  authMiddleware,
  validateResourceMiddleware(deleteGame),
  deleteGameHandler,
);
