import express, { type Router } from "express";
import { validateResourceMiddleware } from "../../../middlewares/validation.middleware.ts";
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
  validateResourceMiddleware(createGameSchema),
  createGameHandler,
);

gameRoute.patch("/:id", validateResourceMiddleware(editGame), editGameHandler);

gameRoute.delete(
  "/:id",
  validateResourceMiddleware(deleteGame),
  deleteGameHandler,
);
