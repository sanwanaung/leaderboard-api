import { type Response } from "express";
import type { ErrorCode } from "./error-helper.ts";

export type ApiMeta = {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ApiSuccessResponse<T> = {
  status: "success";
  statusCode?: number;
  data: T;
  message: string;
  meta?: ApiMeta;
};

export type ApiErrorResponse = {
  status: "error";
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
  };
};

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export function sendSuccess<T>(
  res: Response,
  data: T,
  options?: {
    statusCode?: number;
    message: string;
    meta?: ApiMeta;
  },
): Response<ApiSuccessResponse<T>> {
  const { message, meta, statusCode = 200 } = options ?? {};

  return res.status(statusCode).json({
    status: "success",
    statusCode: statusCode,
    ...(message && { message }),
    data: data,
    ...(meta && { meta }),
  });
}
