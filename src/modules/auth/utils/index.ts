import { createHash, randomBytes, randomInt, createHmac } from "node:crypto";
import { config } from "../../../config/env-config.ts";

export const generatehashToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};

export const generateRawToken = (): string => {
  return randomBytes(32).toString("hex");
};

export const generateResetPasswordCode = (): string => {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
};

export const generateHashResetCode = (code: string): string =>
  createHmac("sha256", config.RESET_TOKEN_SECRET).update(code).digest("hex");
