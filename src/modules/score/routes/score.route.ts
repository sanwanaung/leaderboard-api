import express, { type Router } from "express";
import { authMiddleware } from "../../../middlewares/auth.middleware.ts";
import { validateResourceMiddleware } from "../../../middlewares/validation.middleware.ts";
import { createScoreSchema } from "../schemas/score.schema.ts";
import { createScoreHandler } from "../handlers/score.handler.ts";

export const scoreRoute: Router = express.Router();

scoreRoute.post(
  "/",
  authMiddleware,
  validateResourceMiddleware(createScoreSchema),
  createScoreHandler,
);
