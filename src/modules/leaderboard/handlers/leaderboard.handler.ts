import { type NextFunction, type Request, type Response } from "express";
import logger from "../../../utils/logger.ts";
import { AppError } from "../../../utils/app-error.ts";
import { sendSuccess } from "../../../utils/api-response.ts";
import { findGameById } from "../../game/services/game.service.ts";
import type {
  GlobalLeaderboardSchema,
  GameLeaderboardSchema,
  MyGameLeaderboardSchema,
} from "../schemas/leaderboard.schema.ts";
import type { ValidatedRequest } from "../../../middlewares/validation.middleware.ts";
import {
  getGameUserLeaderboard,
  getGameLeaderboard,
  getGlobalLeaderboard,
  getGlobalUserLeaderboard,
} from "../services/leaderboard.service.ts";

const getPagination = (query: {
  page?: number | undefined;
  limit?: number | undefined;
}) => {
  return { page: query.page ?? 1, limit: query.limit ?? 10 };
};

export const getGlobalLeaderboardHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { page, limit } = getPagination(
      (req as ValidatedRequest<GlobalLeaderboardSchema>).validated.query,
    );
    const { entries, total } = await getGlobalLeaderboard(page, limit);
    const leaderboard = entries.map((entry) => ({
      user_id: entry.user_id,
      username: entry.username,
      global_score: entry.score,
      rank: entry.rank,
    }));

    return sendSuccess(res, leaderboard, {
      message: "Global leaderboard retrieved successfully.",
      meta: {
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    logger.error(`Error in retrieving global leaderboard: ${error}`);
    return next(error);
  }
};

export const getGameLeaderboardHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = (req as ValidatedRequest<GameLeaderboardSchema>).validated;
    const { gameId } = validated.params;
    const { page, limit } = getPagination(validated.query);

    const game = await findGameById(gameId);
    if (!game) throw new AppError("NOT_FOUND", "Game not found.");

    const { entries, total } = await getGameLeaderboard(gameId, page, limit);
    const leaderboard = entries.map((entry) => ({
      user_id: entry.user_id,
      username: entry.username,
      best_score: entry.score,
      rank: entry.rank,
    }));

    return sendSuccess(res, leaderboard, {
      message: "Game leaderboard retrieved successfully.",
      meta: {
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    logger.error(`Error in retrieving game leaderboard: ${error}`);
    return next(error);
  }
};

export const getMyGlobalLeaderboardHandler = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user_id = res.locals.userId as string;
    const userLeaderboard = await getGlobalUserLeaderboard(user_id);

    if (!userLeaderboard) {
      return sendSuccess(res, null, {
        message: "You don't have a global ranking yet.",
      });
    }

    return sendSuccess(
      res,
      {
        user_id: userLeaderboard.user_id,
        username: userLeaderboard.username,
        global_score: userLeaderboard.score,
        rank: userLeaderboard.rank,
      },
      { message: "Your global ranking was retrieved successfully." },
    );
  } catch (error) {
    logger.error(`Error in retrieving your global ranking: ${error}`);
    return next(error);
  }
};

export const getMyGameLeaderboardHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { gameId } =
      (req as ValidatedRequest<MyGameLeaderboardSchema>).validated.params;
    const user_id = res.locals.userId as string;

    const game = await findGameById(gameId);
    if (!game) throw new AppError("NOT_FOUND", "Game not found.");

    const userLeaderboard = await getGameUserLeaderboard(gameId, user_id);
    if (!userLeaderboard) {
      return sendSuccess(res, null, {
        message: "You don't have a ranking for this game yet.",
      });
    }

    return sendSuccess(
      res,
      {
        user_id: userLeaderboard.user_id,
        username: userLeaderboard.username,
        best_score: userLeaderboard.score,
        rank: userLeaderboard.rank,
      },
      { message: "Your game ranking was retrieved successfully." },
    );
  } catch (error) {
    logger.error(`Error in retrieving your game ranking: ${error}`);
    return next(error);
  }
};
