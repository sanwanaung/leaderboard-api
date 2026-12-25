import express, { type Router } from "express";
import { validateResourceMiddleware } from "../../../middlewares/validation.middleware.ts";
import { getTopPlayersReportHandler } from "../handlers/report.handler.ts";
import { topPlayersReportSchema } from "../schemas/report.schema.ts";
import { authMiddleware } from "../../../middlewares/auth.middleware.ts";

export const reportRoute: Router = express.Router();

reportRoute.get(
  "/top-players",
  authMiddleware,
  validateResourceMiddleware(topPlayersReportSchema),
  getTopPlayersReportHandler,
);
