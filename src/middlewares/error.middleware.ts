import * as z from "zod";
import { type Request, type Response, type NextFunction } from "express";
import logger from "../utils/logger.ts";
import { AppError } from "../utils/app-error.ts";
import type { ApiErrorResponse } from "../utils/api-response.ts";
import {
  mapDatabaseError,
  type IncomingErrors,
} from "../utils/error-helper.ts";
import { DatabaseError } from "pg";

export const errorMiddleware = (
  error: IncomingErrors,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // if (res.headersSent) {
  //   return next(error);
  // }
  let appError: AppError;

  if (error instanceof z.ZodError) {
    const message = error.issues[0]?.message ?? "Validation failed";
    appError = new AppError("BAD_REQUEST", message, true);
  } else if (error instanceof DatabaseError) {
    appError = mapDatabaseError(error);
  } else if (error instanceof AppError) {
    appError = error;
  } else {
    appError = new AppError("INTERNAL", "Internal server error", false);
  }

  if (appError.isOperational) {
    logger.warn({
      message: appError.message,
      code: appError.code,
      statusCode: appError.statusCode,
      method: req.method,
      path: req.originalUrl,
    });
  } else {
    logger.error({
      message: appError.message,
      code: appError.code,
      statusCode: appError.statusCode,
      originalError: error instanceof Error ? error.message : String(error),
      pgCode: error instanceof DatabaseError ? error.code : undefined,
      constraint: error instanceof DatabaseError ? error.constraint : undefined,
      stack: error instanceof Error ? error.stack : undefined,
      method: req.method,
      path: req.originalUrl,
    });
  }

  const response: ApiErrorResponse = {
    status: "error",
    error: {
      code: appError.code,
      message: appError.message,
    },
  };

  res.status(appError.statusCode).json(response);
};
