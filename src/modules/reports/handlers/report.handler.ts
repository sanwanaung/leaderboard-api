import { type NextFunction, type Request, type Response } from "express";
import logger from "../../../utils/logger.ts";
import { sendSuccess } from "../../../utils/api-response.ts";
import type { TopPlayersReportSchema } from "../schemas/report.schema.ts";
import { getTopPlayersReport } from "../services/report.service.ts";
import type { ValidatedRequest } from "../../../middlewares/validation.middleware.ts";

export const getTopPlayersReportHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { start_date, end_date, page = 1, limit = 10 } =
      (req as ValidatedRequest<TopPlayersReportSchema>).validated.query;

    const { entries, total } = await getTopPlayersReport(
      start_date,
      end_date,
      page,
      limit,
    );

    return sendSuccess(res, entries, {
      message: "Top players report retrieved successfully.",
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
    logger.error(`Error in retrieving top players report: ${error}`);
    return next(error);
  }
};
