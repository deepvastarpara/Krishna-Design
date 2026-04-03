import { z } from "zod";

const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const PHONE_REGEX = /^[0-9]{10}$/;

/* =========================
   Create Party
========================= */
export const createPartySchema = z.object({
  body: z.object({
    code: z.string().min(2).max(20).trim().toUpperCase(),

    name: z.string().min(2).max(100).trim(),

    address: z.string().min(5).max(200).trim(),

    state: z.string().min(2),

    gstNo: z.string().toUpperCase().regex(GST_REGEX, "Invalid GST number"),

    panNo: z
      .string()
      .optional()
      .refine(
        (val) => !val || val === "" || PAN_REGEX.test(val),
        "Invalid PAN number"
      ),

    contactNo: z
      .string()
      .optional()
      .refine(
        (val) => !val || val === "" || PHONE_REGEX.test(val),
        "Phone number must be 10 digits"
      ),
  }),
});

/* =========================
   Update Party
========================= */
export const updatePartySchema = z.object({
  params: z.object({
    id: z.string().min(1, "Party ID is required"),
  }),
  body: z
    .object({
      name: z.string().min(2).max(100).trim().optional(),

      address: z.string().min(5).max(200).trim().optional(),

      state: z.string().min(2).optional(),

      gstNo: z
        .string()
        .toUpperCase()
        .regex(GST_REGEX, "Invalid GST number")
        .optional(),

      panNo: z
        .string()
        .optional()
        .refine(
          (val) => !val || val === "" || PAN_REGEX.test(val),
          "Invalid PAN number"
        ),

      contactNo: z
        .string()
        .optional()
        .refine(
          (val) => !val || val === "" || PHONE_REGEX.test(val),
          "Phone number must be 10 digits"
        ),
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
   Types
========================= */
export type CreatePartyInput = z.infer<typeof createPartySchema>["body"];

export type UpdatePartyInput = z.infer<typeof updatePartySchema>["body"];
