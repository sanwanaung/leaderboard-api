import express, { type Router } from "express";
import { validateResourceMiddleware } from "../../../middlewares/validation.middleware.ts";
import {
  forgotPasswordSchema,
  newPasswordSchema,
  signInSchema,
  signUpSchema,
  verifyEmailSchema,
} from "../schemas/auth.schema.ts";
import {
  forgotPasswordHandler,
  newPasswordHandler,
  refreshTokenHandler,
  signInHandler,
  signUpHandler,
  verifyEmailHandler,
} from "../handlers/auth.handler.ts";

export const authRoute: Router = express.Router();

authRoute.post(
  "/signup",
  validateResourceMiddleware(signUpSchema),
  signUpHandler,
);
authRoute.get(
  "/verify-email",
  validateResourceMiddleware(verifyEmailSchema),
  verifyEmailHandler,
);
authRoute.post(
  "/signin",
  validateResourceMiddleware(signInSchema),
  signInHandler,
);
authRoute.post("/refresh-token", refreshTokenHandler);

authRoute.post(
  "/forgot-password",
  validateResourceMiddleware(forgotPasswordSchema),
  forgotPasswordHandler,
);

authRoute.post(
  "/new-password",
  validateResourceMiddleware(newPasswordSchema),
  newPasswordHandler,
);
