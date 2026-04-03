import { Router } from "express";
import {
  register,
  login,
  logout,
  refreshToken,
  getMe,
  forgotPassword,
  verifyOtp,
  resetPassword,
} from "../controllers/auth.controller";

import { validate } from "../middlewares/validate.middleware";
import { authenticate } from "../middlewares/auth.middleware";

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema,
} from "../validation/auth.validation";

const router = Router();

/* =========================
   Public Routes
========================= */

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/refresh-token", refreshToken);

/* =========================
   Forgot Password Flow
========================= */

router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/verify-otp", validate(verifyOtpSchema), verifyOtp);
router.post("/reset-password", validate(resetPasswordSchema), resetPassword);

/* =========================
   Protected Routes
========================= */

router.post("/logout", authenticate, logout);
router.get("/me", authenticate, getMe);

export default router;
