import { type Request, type Response, type NextFunction } from "express";
import logger from "../../../utils/logger.ts";
import type {
  CreateGameSchema,
  DeleteGameSchema,
  EditGameSchema,
} from "../schemas/game.schema.ts";
import {
  createGame,
  deleteGameById,
  editGameById,
  findGameById,
  findGameByName,
} from "../services/game.service.ts";
import { AppError } from "../../../utils/app-error.ts";
import { sendSuccess } from "../../../utils/api-response.ts";
import { removeGameLeaderboard } from "../../leaderboard/services/leaderboard.service.ts";
import type { ValidatedRequest } from "../../../middlewares/validation.middleware.ts";

export const createGameHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, description, is_active } =
      (req as ValidatedRequest<CreateGameSchema>).validated.body;

    const isExistGame = await findGameByName(name.toLocaleLowerCase());
    if (isExistGame) throw new AppError("CONFLICT", "Game already existed.");

    const newGame = await createGame(name, description, is_active);

    return sendSuccess(res, newGame, {
      message: "Created game successfully.",
      statusCode: 201,
    });
  } catch (error) {
    logger.error(`Error in creating game: ${error}`);
    return next(error);
  }
};

export const editGameHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = (req as ValidatedRequest<EditGameSchema>).validated.params;
    const { name, description, is_active } =
      (req as ValidatedRequest<EditGameSchema>).validated.body;

    const isExistGame = await findGameById(id);
    if (!isExistGame) throw new AppError("BAD_REQUEST", "Invalid request.");
    const updatedGame = await editGameById(
      name ?? isExistGame.name,
      description ?? isExistGame.description,
      is_active ?? isExistGame.is_active,
      id,
    );
    return sendSuccess(res, updatedGame, {
      message: "Updated successfully.",
      statusCode: 200,
    });
  } catch (error) {
    logger.error(`Error in editing game: ${error}`);
    return next(error);
  }
};

export const deleteGameHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = (req as ValidatedRequest<DeleteGameSchema>).validated.params;

    const isExistGame = await findGameById(id);
    if (!isExistGame) throw new AppError("BAD_REQUEST", "Invalid request.");

    const { game: deletedGame, user_ids } = await deleteGameById(id);

    try {
      await removeGameLeaderboard(id, user_ids);
    } catch (error) {
      logger.error(`Redis leaderboard sync failed after game deletion: ${error}`);
    }

    return sendSuccess(res, deletedGame, {
      message: "Deleted successfully.",
      statusCode: 200,
    });
  } catch (error) {
    logger.error(`Error in deleting game: ${error}`);
    return next(error);
  }
};
