import { type NextFunction, type Response, type Request } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type {
  ForgotPasswordSchema,
  NewPasswordSchema,
  SignInSchema,
  SignUpSchema,
  VerifyEmailSchema,
} from "../schemas/auth.schema.ts";
import { AppError } from "../../../utils/app-error.ts";
import {
  createNewUser,
  findUserByEmail,
  findUserByIdentifier,
  updateEmailVerifyByUserId,
  updatePassword,
} from "../../users/services/user.service.ts";
import { createUniqueName } from "../../users/utils/username.ts";
import {
  createEmailVerificationToken,
  createForgotPasswordToken,
  deleteEmailVerificationToken,
  deleteForgetPasswordToken,
  findValidEmailVerificationToken,
  findValidForgotPasswordToken,
} from "../services/auth.service.ts";
import {
  EMAIL_VERIFY_TOKEN_EXPIRY_MINUTES,
  FORGOT_PASSWORD_RESET_TOKEN_EXPIRY_MINUTES,
} from "../utils/constants.ts";
import {
  generatehashToken,
  generateRawToken,
  generateResetPasswordCode,
  generateHashResetCode,
} from "../utils/index.ts";
import { sendSuccess } from "../../../utils/api-response.ts";
import { config } from "../../../config/env-config.ts";
import { sendEmail } from "../../../libs/resend.ts";
import { getEmailVerifyTemplate } from "../templates/email-verify.template.ts";
import logger from "../../../utils/logger.ts";
import { exclude } from "../../users/utils/index.ts";
import {
  createJwtToken,
  getJwtTokenExpiresTime,
  getJwtTokenSecret,
  TOKEN_TYPES,
  validateJwtPayload,
  verifyJwtToken,
} from "../utils/jwt.ts";
import { clearCookie, isValidCookie, setCookie } from "../utils/cookie.ts";
import { getPasswordResetTemplate } from "../templates/password-reset.template.ts";
import type { User } from "../../../types/user.type.ts";
import type { ValidatedRequest } from "../../../middlewares/validation.middleware.ts";

export const signUpHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, password } =
      (req as ValidatedRequest<SignUpSchema>).validated.body;

    const missingFields: string[] = [];
    if (!name) missingFields.push("name");
    if (!email) missingFields.push("email");
    if (!password) missingFields.push("password");

    if (missingFields.length > 0)
      throw new AppError(
        "BAD_REQUEST",
        `Missing required fields: ${missingFields.join(", ")}`,
      );

    const isExistUser = await findUserByEmail(email);

    if (isExistUser) {
      throw new AppError("CONFLICT", "Email address is already in use.");
    }

    const uniqueName = createUniqueName({ name });
    const SALT_ROUNDS = 10;
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await createNewUser(name, password_hash, email, uniqueName);
    if (!user) return;

    const rawToken = generateRawToken();
    const hashToken = generatehashToken(rawToken);
    const expires_at = new Date(
      Date.now() + EMAIL_VERIFY_TOKEN_EXPIRY_MINUTES * 60 * 1000,
    );
    const verifyUrl = new URL("/api/v1/auth/verify-email", config.APP_BASE_URL);
    verifyUrl.searchParams.set("token", rawToken);

    await createEmailVerificationToken(hashToken, user.id, expires_at);
    const { error } = await sendEmail(
      user.email,
      "Verify Your Email",
      getEmailVerifyTemplate(
        name,
        verifyUrl,
        EMAIL_VERIFY_TOKEN_EXPIRY_MINUTES,
      ),
    );

    const userWithoutPassword = exclude(user, ["password_hash"]);

    if (error) {
      logger.error(`Verification email failed: ${error.message}`);

      return sendSuccess(res, userWithoutPassword, {
        message:
          "Account created successfully, but we couldn't send the verification email. Please request a new verification email.",
        statusCode: 201,
      });
    }

    return sendSuccess(res, userWithoutPassword, {
      message: "Account created successfully.",
      statusCode: 201,
    });
  } catch (error) {
    logger.error(`Signup Error: ${error}`);
    return next(error);
  }
};

export const signInHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { password, identifier } =
      (req as ValidatedRequest<SignInSchema>).validated.body;

    const isExistUser = await findUserByIdentifier(identifier);

    if (!isExistUser)
      throw new AppError("UNAUTHORIZED", "Invalid username/email or password.");

    const isValidPassword = await bcrypt.compare(
      password,
      isExistUser.password_hash,
    );

    if (!isValidPassword)
      throw new AppError("UNAUTHORIZED", "Invalid username/email or password.");

    if (!isExistUser.email_verified_at) {
      const rawToken = generateRawToken();
      const hashToken = generatehashToken(rawToken);
      const expires_at = new Date(
        Date.now() + EMAIL_VERIFY_TOKEN_EXPIRY_MINUTES * 60 * 1000,
      );
      const verifyUrl = new URL(
        "/api/v1/auth/verify-email",
        config.APP_BASE_URL,
      );
      verifyUrl.searchParams.set("token", rawToken);

      const token = await findValidEmailVerificationToken(hashToken);

      if (!token) {
        await createEmailVerificationToken(
          hashToken,
          isExistUser.id,
          expires_at,
        );
      }

      const { error } = await sendEmail(
        isExistUser.email,
        "Verify Your Email",
        getEmailVerifyTemplate(
          isExistUser.name,
          verifyUrl,
          EMAIL_VERIFY_TOKEN_EXPIRY_MINUTES,
        ),
      );

      const userWithoutPassword = exclude(isExistUser, ["password_hash"]);
      if (error) {
        logger.error(`Sending Verification email failed: ${error.message}`);
      }
      return sendSuccess(res, userWithoutPassword, {
        message: "Verification email sent successfully.",
        statusCode: 200,
      });
    }

    const payload = {
      user_id: isExistUser.id,
      email: isExistUser.email,
    };

    const accessTokenSecret = getJwtTokenSecret(TOKEN_TYPES.ACCESS_TOEN);
    const accessTokenExpiresTime = getJwtTokenExpiresTime(
      TOKEN_TYPES.ACCESS_TOEN,
    );
    const accessToken = createJwtToken(payload, accessTokenSecret, {
      expiresIn: String(accessTokenExpiresTime) as NonNullable<
        jwt.SignOptions["expiresIn"]
      >,
    });

    const refreshTokenSecret = getJwtTokenSecret(TOKEN_TYPES.REFRESH_TOKEN);
    const refreshTokenExpiresTime = getJwtTokenExpiresTime(
      TOKEN_TYPES.REFRESH_TOKEN,
    );
    const refreshToken = createJwtToken(payload, refreshTokenSecret, {
      expiresIn: String(refreshTokenExpiresTime) as NonNullable<
        jwt.SignOptions["expiresIn"]
      >,
    });

    setCookie(res, refreshToken);
    const userWithoutPassword = exclude(isExistUser, ["password_hash"]);

    return sendSuccess(
      res,
      { ...userWithoutPassword, accessToken },
      {
        message: "Signin successfully.",
        statusCode: 200,
      },
    );
  } catch (error) {
    logger.error(`Error In Signin: ${error}`);
    return next(error);
  }
};

export const verifyEmailHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { token } =
      (req as ValidatedRequest<VerifyEmailSchema>).validated.query;

    const hashToken = generatehashToken(token);

    const isExistToken = await findValidEmailVerificationToken(hashToken);
    if (!isExistToken) throw new AppError("NOT_FOUND", "Invalid token");

    await updateEmailVerifyByUserId(isExistToken.user_id);

    await deleteEmailVerificationToken(isExistToken.user_id);

    return sendSuccess(res, null, {
      statusCode: 200,
      message: "Email address verified successfully.",
    });
  } catch (error) {
    logger.error(`Verify Email Error: ${error}`);
    return next(error);
  }
};

export const refreshTokenHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const cookies = req.cookies;
    if (!isValidCookie(cookies))
      throw new AppError("UNAUTHORIZED", "Refresh token is required.");

    const refreshToken = cookies.token;
    const verifiedJwtToken = verifyJwtToken(
      refreshToken,
      getJwtTokenSecret(TOKEN_TYPES.REFRESH_TOKEN),
    );

    const { error, data } = validateJwtPayload(verifiedJwtToken);
    if (error) throw new AppError("FORBIDDEN", "Forbidden");

    const user = await findUserByEmail(data.email);
    if (!user) {
      clearCookie(res);
      throw new AppError("FORBIDDEN", "Forbidden.");
    }

    const newPayload = {
      user_id: user.id,
      email: user.email,
    };

    const accessToken = createJwtToken(
      newPayload,
      getJwtTokenSecret(TOKEN_TYPES.ACCESS_TOEN),
      {
        expiresIn: String(
          getJwtTokenExpiresTime(TOKEN_TYPES.ACCESS_TOEN),
        ) as NonNullable<jwt.SignOptions["expiresIn"]>,
      },
    );

    const newRefreshToken = createJwtToken(
      newPayload,
      getJwtTokenSecret(TOKEN_TYPES.REFRESH_TOKEN),
      {
        expiresIn: String(
          getJwtTokenExpiresTime(TOKEN_TYPES.REFRESH_TOKEN),
        ) as NonNullable<jwt.SignOptions["expiresIn"]>,
      },
    );

    setCookie(res, newRefreshToken);

    return sendSuccess(
      res,
      { accessToken },
      {
        message: "Created accesstoken successfully.",
        statusCode: 200,
      },
    );
  } catch (error) {
    logger.error(`Error in refreshtoken: ${error}`);
    return next(error);
  }
};

export const forgotPasswordHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email } =
      (req as ValidatedRequest<ForgotPasswordSchema>).validated.body;

    const isExistUser = await findUserByEmail(email);

    if (isExistUser?.email_verified_at) {
      const code = generateResetPasswordCode();
      const code_hash = generateHashResetCode(code);
      const expires_at = new Date(
        Date.now() + FORGOT_PASSWORD_RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000,
      );
      const token = await findValidForgotPasswordToken(code_hash);
      if (!token) {
        await createForgotPasswordToken(code_hash, isExistUser.id, expires_at);
      }

      const { error } = await sendEmail(
        isExistUser.email,
        "Reset Your Password",
        getPasswordResetTemplate(
          isExistUser.name,
          code,
          FORGOT_PASSWORD_RESET_TOKEN_EXPIRY_MINUTES,
        ),
      );

      if (error) {
        logger.error(`Error on sending reset password code email: ${error}`);
      }
    }

    return sendSuccess(res, null, {
      message: "Email has been sent successfully.Check your indox and spam.",
      statusCode: 200,
    });
  } catch (error) {
    logger.error(`Error in forgot password: ${error}`);
    return next(error);
  }
};

export const newPasswordHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { code, newPassword } =
      (req as ValidatedRequest<NewPasswordSchema>).validated.body;

    const hashCode = generateHashResetCode(code);

    const isExistHasCode = await findValidForgotPasswordToken(hashCode);
    if (!isExistHasCode)
      throw new AppError("BAD_REQUEST", "Invalid or expired reset code.");

    const isExistUser = await findUserByIdentifier(isExistHasCode.user_id);
    if (!isExistUser || !isExistUser.email_verified_at)
      throw new AppError("BAD_REQUEST", "Invalid or expired reset code.");

    const SALT_ROUNDS = 10;
    const hash_password = await bcrypt.hash(newPassword, SALT_ROUNDS);

    const updatedUser = await updatePassword(hash_password, isExistUser.id);
    await deleteForgetPasswordToken(isExistUser.id);
    const user = exclude(updatedUser as User, ["password_hash"]);

    return sendSuccess(res, user, {
      message: "Password has been updated successfully.",
      statusCode: 200,
    });
  } catch (error) {
    logger.error(`Error in new passowrd: ${error}`);
    return next(error);
  }
};
