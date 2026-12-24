import * as z from "zod";
import { type Request, type Response, type NextFunction } from "express";
import logger from "../utils/logger.ts";

type ValidatedRequest<T extends z.ZodType> = Request & {
  validated: z.infer<T>;
};

export const validateResourceMiddleware =
  <T extends z.ZodType>(schema: T) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const { data, error, success } = schema.safeParse({
      body: { ...req.body },
      params: { ...req.params },
      query: { ...req.query },
    });

    if (!success) {
      logger.error(`${error}`);
      return next(error);
    }

    (req as ValidatedRequest<T>).validated = data;
    next();
  };
