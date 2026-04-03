import { z } from "zod";

const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[A-Z0-9]{1}Z[A-Z0-9]{1}$/;

/* =========================
   Update Profile
========================= */

export const updateProfileSchema = z.object({
  body: z
    .object({
      firstName: z.string().min(2).max(50).optional(),

      lastName: z.string().min(2).max(50).optional(),

      email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Please provide a valid email address")
        .optional(),
    })
    .refine(
      (data) =>
        Object.values(data).some((val) => val !== undefined && val !== ""),
      {
        message: "At least one valid field must be provided for update",
      }
    ),
});

/* =========================
   Update Company
========================= */

export const updateCompanySchema = z.object({
  body: z
    .object({
      name: z.string().min(2).optional(),

      address: z.string().optional(),

      gstin: z
        .string()
        .optional()
        .transform((val) => val?.toUpperCase())
        .refine(
          (val) => !val || val === "" || GST_REGEX.test(val),
          "Invalid GSTIN format"
        ),

      stateCode: z.string().optional(),

      state: z.string().optional(),

      phone: z.string().max(15).optional(),

      invoicePrefix: z.string().min(1).max(10).toUpperCase().optional(),

      bankName: z.string().optional(),

      bankAccountNo: z.string().optional(),

      bankIfsc: z.string().optional(),

      termsConditions: z.string().optional(),
    })
    .refine(
      (data) =>
        Object.values(data).some((val) => val !== undefined && val !== ""),
      {
        message: "At least one valid field must be provided for update",
      }
    ),
});

/* =========================
   Change Password
========================= */

export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1),

      newPassword: z
        .string()
        .min(8)
        .regex(/[A-Z]/)
        .regex(/[a-z]/)
        .regex(/[0-9]/),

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

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>["body"];

export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>["body"];

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>["body"];
