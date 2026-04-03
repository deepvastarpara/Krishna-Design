import jwt, { SignOptions, JwtPayload as JwtBasePayload } from "jsonwebtoken";
import { appConfig } from "../config/app.config";
import { AppError } from "./appError";
import { ErrorCode } from "../enums/error-code.enums";
import { HttpStatusCode } from "../config/http.config";

/* =========================
Custom JWT Payload
========================= */

export interface JwtPayload extends JwtBasePayload {
  userId: string;
  email: string;
}

/* =========================
Common Token Options
========================= */

const baseOptions: SignOptions = {
  issuer: "invoice-app",
  audience: "invoice-users",
};

/* =========================
Sign Access Token
========================= */

export const signAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, appConfig.jwt.ACCESS_SECRET, {
    ...baseOptions,
    expiresIn: appConfig.jwt.ACCESS_EXPIRES_IN,
  });
};

/* =========================
Sign Refresh Token
========================= */

export const signRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, appConfig.jwt.REFRESH_SECRET, {
    ...baseOptions,
    expiresIn: appConfig.jwt.REFRESH_EXPIRES_IN,
  });
};

/* =========================
Verify Access Token
========================= */

export const verifyAccessToken = (token: string): JwtPayload => {
  try {
    const decoded = jwt.verify(
      token,
      appConfig.jwt.ACCESS_SECRET
    ) as JwtPayload;

    return decoded;
  } catch (error: any) {
    if (error.name === "TokenExpiredError") {
      throw new AppError(
        "Access token expired",
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.AUTH_TOKEN_EXPIRED
      );
    }

    throw new AppError(
      "Invalid access token",
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.AUTH_TOKEN_INVALID
    );
  }
};

/* =========================
Verify Refresh Token
========================= */

export const verifyRefreshToken = (token: string): JwtPayload => {
  try {
    const decoded = jwt.verify(
      token,
      appConfig.jwt.REFRESH_SECRET
    ) as JwtPayload;

    return decoded;
  } catch (error: any) {
    if (error.name === "TokenExpiredError") {
      throw new AppError(
        "Refresh token expired. Please log in again.",
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.AUTH_REFRESH_TOKEN_EXPIRED
      );
    }

    throw new AppError(
      "Invalid refresh token",
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.AUTH_REFRESH_TOKEN_INVALID
    );
  }
};
