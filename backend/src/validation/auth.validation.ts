import { z } from "zod";

/* =========================
   Common Fields
========================= */

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please provide a valid email address");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Must contain uppercase letter")
  .regex(/[a-z]/, "Must contain lowercase letter")
  .regex(/[0-9]/, "Must contain number")
  .regex(/[!@#$%^&*]/, "Must contain special character");

const otpSchema = z.string().regex(/^\d{6}$/, "OTP must be exactly 6 digits");

/* =========================
   Register
========================= */

export const registerSchema = z.object({
  body: z.object({
    firstName: z.string().min(2).max(50).trim(),

    lastName: z.string().min(2).max(50).trim(),

    email: emailSchema,

    password: passwordSchema,
  }),
});

/* =========================
   Login
========================= */

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required"),
  }),
});

/* =========================
   Forgot Password
========================= */

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: emailSchema,
  }),
});

/* =========================
   Verify OTP
========================= */

export const verifyOtpSchema = z.object({
  body: z.object({
    email: emailSchema,
    otp: otpSchema,
  }),
});

/* =========================
   Reset Password
========================= */

export const resetPasswordSchema = z.object({
  body: z
    .object({
      email: emailSchema,
      otp: otpSchema,
      newPassword: passwordSchema,
      confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }),
});

/* =========================
   Types
========================= */

export type RegisterInput = z.infer<typeof registerSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>["body"];
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>["body"];
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>["body"];
