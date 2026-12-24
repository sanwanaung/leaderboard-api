import * as z from "zod";
import { DatabaseError } from "pg";
import { AppError } from "./app-error.ts";

export const ErrorCodes = {
  UNAUTHORIZED: "unauthorized",
  BAD_REQUEST: "bad_request",
  NOT_FOUND: "not_found",
  CONFLICT: "conflict",
  INTERNAL: "internal",
  FORBIDDEN: "FORBIDDEN",
} as const;

export type ErrorCode = keyof typeof ErrorCodes;

export const STATUS_BY_CODE: Record<ErrorCode, number> = {
  UNAUTHORIZED: 401,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL: 500,
  FORBIDDEN: 403,
};

export const MESSAGE_BY_CODE: Record<ErrorCode, string> = {
  UNAUTHORIZED: "Authentication required!",
  BAD_REQUEST: "Bad request!",
  NOT_FOUND: "Resource not found!",
  CONFLICT: "Resource conflict",
  INTERNAL: "Internal server error",
  FORBIDDEN: "Forbidden",
};

export type IncomingErrors = z.ZodError | AppError | DatabaseError | unknown;

export function mapDatabaseError(error: DatabaseError): AppError {
  switch (error.code) {
    case "23505":
      if (error.constraint === "users_email_key") {
        return new AppError(
          "CONFLICT",
          "Email address is already in use.",
          true,
        );
      }
      return new AppError(
        "CONFLICT",
        "A record with this value already exists.",
        true,
      );

    case "23503":
      return new AppError(
        "BAD_REQUEST",
        "Referenced resource does not exist.",
        true,
      );

    case "22P02":
      return new AppError("BAD_REQUEST", "Invalid ID format.", true);

    case "23502":
      return new AppError(
        "BAD_REQUEST",
        `Missing required field: ${error.column ?? "unknown"}.`,
        true,
      );

    case "23514":
      return new AppError(
        "BAD_REQUEST",
        "Input violates database constraint rules.",
        true,
      );

    default:
      return new AppError("INTERNAL", "Internal Server Error", false);
  }
}
