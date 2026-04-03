import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { authService } from "../services/auth.service";
import { sendSuccess } from "../utils/apiResponse";
import { HttpStatusCode } from "../config/http.config";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import { AuthRequest } from "../@types";
import { appConfig } from "../config/app.config";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: appConfig.NODE_ENV === "production",
  sameSite: "strict" as const,
};

const ACCESS_TOKEN_COOKIE_MAX_AGE = 15 * 60 * 1000;
const REFRESH_TOKEN_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const accessCookieOptions = {
  ...COOKIE_OPTIONS,
  maxAge: ACCESS_TOKEN_COOKIE_MAX_AGE,
};

const refreshCookieOptions = {
  ...COOKIE_OPTIONS,
  maxAge: REFRESH_TOKEN_COOKIE_MAX_AGE,
};

/* =========================
   Register
========================= */

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await authService.register(
    req.body
  );

  res.cookie("accessToken", accessToken, accessCookieOptions);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);

  return sendSuccess({
    res,
    message: "Registration successful",
    data: { user },
    statusCode: HttpStatusCode.CREATED,
  });
});

/* =========================
   Login
========================= */

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);

  res.cookie("accessToken", accessToken, accessCookieOptions);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);

  return sendSuccess({
    res,
    message: "Login successful",
    data: { user },
  });
});

/* =========================
   Refresh Token
========================= */

export const refreshToken = asyncHandler(
  async (req: Request, res: Response) => {
    const token = req.cookies?.refreshToken;

    if (!token) {
      throw new AppError(
        "Refresh token is missing",
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.AUTH_REFRESH_TOKEN_MISSING
      );
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await authService.refreshTokens(token);

    res.cookie("accessToken", accessToken, accessCookieOptions);
    res.cookie("refreshToken", newRefreshToken, refreshCookieOptions);

    return sendSuccess({
      res,
      message: "Tokens refreshed successfully",
    });
  }
);

/* =========================
   Logout
========================= */

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.user?.userId) {
    await authService.logout(req.user.userId);
  }

  res.clearCookie("accessToken", COOKIE_OPTIONS);
  res.clearCookie("refreshToken", COOKIE_OPTIONS);

  return sendSuccess({
    res,
    message: "Logged out successfully",
  });
});

/* =========================
   Get Profile
========================= */

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await authService.getProfile(req.user!.userId);

  return sendSuccess({
    res,
    message: "Profile fetched successfully",
    data: { user },
  });
});

/* =========================
   Forgot Password
========================= */

export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body);

    return sendSuccess({
      res,
      message: result.message,
    });
  }
);

/* =========================
   Verify OTP
========================= */

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.verifyOtp(req.body);

  return sendSuccess({
    res,
    message: result.message,
  });
});

/* =========================
   Reset Password
========================= */

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await authService.resetPassword(req.body);

    return sendSuccess({
      res,
      message: result.message,
    });
  }
);
