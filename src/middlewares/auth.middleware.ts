import { type NextFunction, type Request, type Response } from "express";
import { AppError } from "../utils/app-error.ts";
import {
  getJwtTokenSecret,
  TOKEN_TYPES,
  validateJwtPayload,
  verifyJwtToken,
} from "../modules/auth/utils/jwt.ts";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return next(new AppError("UNAUTHORIZED", "Authentication required."));
  }

  try {
    const token = authorization.slice(7);
    const verifiedToken = verifyJwtToken(
      token,
      getJwtTokenSecret(TOKEN_TYPES.ACCESS_TOEN),
    );
    const { success, data } = validateJwtPayload(verifiedToken);

    if (!success) {
      return next(new AppError("UNAUTHORIZED", "Invalid access token."));
    }

    res.locals.userId = data.user_id;
    return next();
  } catch {
    return next(new AppError("UNAUTHORIZED", "Invalid access token."));
  }
};
