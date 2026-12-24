import dotenv from "dotenv";
dotenv.config();

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} environment variable is required`);
  }

  return value;
}

export const config = {
  APP_BASE_URL: requiredEnv("APP_BASE_URL"),
  RESEND_API_KEY: requiredEnv("RESEND_API_KEY"),
  ACCESS_TOKEN: requiredEnv("ACCESS_TOKEN"),
  REFRESH_TOKEN: requiredEnv("REFRESH_TOKEN"),
  RESET_TOKEN_SECRET: requiredEnv("RESET_TOKEN_SECRET"),
};
