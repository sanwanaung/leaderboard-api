import type { Response, CookieOptions } from "express";

export const COOKIE_TOKEN_NAME = "token";
const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000 * 7;

const cookieOptions: CookieOptions = {
  path: "/",
  httpOnly: true,
  maxAge: COOKIE_MAX_AGE,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

export const setCookie = (res: Response, token: string) => {
  res.cookie(COOKIE_TOKEN_NAME, token, cookieOptions);
};

export const clearCookie = (res: Response): void => {
  res.clearCookie(COOKIE_TOKEN_NAME, {
    path: cookieOptions.path,
    httpOnly: cookieOptions.httpOnly,
    secure: cookieOptions.secure,
    sameSite: cookieOptions.sameSite,
  });
};

type ValidCookie = { token: string };

export function isValidCookie(cookies: unknown): cookies is ValidCookie {
  return (
    cookies !== null &&
    typeof cookies === "object" &&
    Object.hasOwn(cookies, "token") &&
    typeof (cookies as ValidCookie).token === "string" &&
    (cookies as ValidCookie).token.trim().length > 0
  );
}
