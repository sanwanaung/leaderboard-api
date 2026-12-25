import { type NextFunction, type Request, type Response } from "express";
import logger from "../../../utils/logger.ts";
import { AppError } from "../../../utils/app-error.ts";
import { sendSuccess } from "../../../utils/api-response.ts";
import type { CreateScoreSchema } from "../schemas/score.schema.ts";
import type { ValidatedRequest } from "../../../middlewares/validation.middleware.ts";
import { syncUserLeaderboards } from "../../leaderboard/services/leaderboard.service.ts";
import {
  createScore,
  findActiveGameById,
} from "../services/score.service.ts";

export const createScoreHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { game_id, score } =
      (req as ValidatedRequest<CreateScoreSchema>).validated.body;
    const user_id = res.locals.userId as string;

    const isActiveGame = await findActiveGameById(game_id);
    if (!isActiveGame) {
      throw new AppError("NOT_FOUND", "Game not found or inactive.");
    }

    const newScore = await createScore(user_id, game_id, score);

    try {
      await syncUserLeaderboards(user_id, game_id);
    } catch (error) {
      logger.error(`Redis leaderboard sync failed: ${error}`);
    }

    return sendSuccess(res, newScore, {
      message: "Score submitted successfully.",
      statusCode: 201,
    });
  } catch (error) {
    logger.error(`Error in submitting score: ${error}`);
    return next(error);
  }
};
