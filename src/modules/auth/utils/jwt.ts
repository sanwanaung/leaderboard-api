import * as z from "zod";
import jwt from "jsonwebtoken";
import { config } from "../../../config/env-config.ts";

export const payloadSchema = z.object({
  user_id: z.string().trim(),
  email: z.email().trim(),
  iat: z.number(),
  exp: z.number(),
});

export enum TOKEN_TYPES {
  ACCESS_TOEN = "ACCESS_TOKEN",
  REFRESH_TOKEN = "REFRESH_TOKEN",
}

export const jwtTokenSecret: Record<TOKEN_TYPES, string> = {
  ACCESS_TOKEN: config.ACCESS_TOKEN,
  REFRESH_TOKEN: config.REFRESH_TOKEN,
};

export const jwtExpiresTime: Record<TOKEN_TYPES, string> = {
  ACCESS_TOKEN: "15m",
  REFRESH_TOKEN: "7d",
};

export const getJwtTokenSecret = (token: TOKEN_TYPES): string => {
  return jwtTokenSecret[token];
};

export const getJwtTokenExpiresTime = (token: TOKEN_TYPES): string => {
  return jwtExpiresTime[token];
};

export const createJwtToken = (
  payload: object,
  secret: string,
  options?: jwt.SignOptions,
) => {
  return jwt.sign(payload, secret, options);
};

export const verifyJwtToken = (token: string, secret: string) => {
  return jwt.verify(token, secret);
};

export const validateJwtPayload = (payload: string | jwt.JwtPayload) => {
  return payloadSchema.safeParse(payload);
};
