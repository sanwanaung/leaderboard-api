import {
  MESSAGE_BY_CODE,
  STATUS_BY_CODE,
  type ErrorCode,
} from "./error-helper.ts";

export class AppError extends Error {
  public readonly code!: ErrorCode;
  public readonly statusCode!: number;
  public readonly isOperational!: boolean;

  constructor(
    code: ErrorCode,
    message?: string,
    isOperational: boolean = true,
  ) {
    super(message ?? MESSAGE_BY_CODE[code]);

    this.name = "AppError";
    this.code = code;
    this.statusCode = STATUS_BY_CODE[code];
    this.isOperational = isOperational;

    Object.setPrototypeOf(this, new.target.prototype);

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this);
    }
  }
}
