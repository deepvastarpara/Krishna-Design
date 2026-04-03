import { Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import { HttpStatusCode } from "../config/http.config";
import { AuthRequest } from "../@types";

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    let token: string | undefined;

    /* =========================
       1. Read token from cookie
    ========================= */

    if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    /* =========================
       2. Read token from header
    ========================= */

    const authHeader = req.headers.authorization;

    if (!token && authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    /* =========================
       3. Token missing
    ========================= */

    if (!token) {
      throw new AppError(
        "Access token is missing. Please log in.",
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.AUTH_TOKEN_MISSING
      );
    }

    /* =========================
       4. Verify token
    ========================= */

    const payload = verifyAccessToken(token);

    req.user = {
      userId: payload.userId,
      email: payload.email,
    };

    next();
  } catch (error) {
    next(error);
  }
};
