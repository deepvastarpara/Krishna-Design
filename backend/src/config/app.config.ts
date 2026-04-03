import { getEnv } from "../utils/getEnv";
import { SignOptions } from "jsonwebtoken";

export const appConfig = {
  NODE_ENV: getEnv("NODE_ENV", "development"),
  PORT: parseInt(getEnv("PORT", "8000")),
  MONGO_URI: getEnv("MONGO_URI"),
  CLIENT_URL: getEnv("CLIENT_URL", "http://localhost:3000"),
  jwt: {
    ACCESS_SECRET: getEnv("JWT_ACCESS_SECRET"),
    REFRESH_SECRET: getEnv("JWT_REFRESH_SECRET"),
    ACCESS_EXPIRES_IN: getEnv(
      "JWT_ACCESS_EXPIRES_IN",
      "15m"
    ) as SignOptions["expiresIn"],
    REFRESH_EXPIRES_IN: getEnv(
      "JWT_REFRESH_EXPIRES_IN",
      "7d"
    ) as SignOptions["expiresIn"],
  },
  email: {
    HOST: getEnv("EMAIL_HOST", "smtp.gmail.com"),
    PORT: parseInt(getEnv("EMAIL_PORT", "587")),
    USER: getEnv("EMAIL_USER"),
    PASS: getEnv("EMAIL_PASS"),
    FROM: getEnv("EMAIL_FROM"),
  },
  otp: {
    EXPIRES_IN_MINUTES: parseInt(getEnv("OTP_EXPIRES_IN_MINUTES", "10")),
  },
} as const;
