import { z } from "zod";

export const createPartySchema = z.object({
  body: z.object({
    code: z
      .string()
      .min(2, "Party code must be at least 2 characters")
      .max(20)
      .trim()
      .toUpperCase(),

    name: z
      .string()
      .min(2, "Party name is required")
      .max(100)
      .trim(),

    address: z
      .string()
      .min(5, "Address is required")
      .max(200)
      .trim(),

    state: z
      .string()
      .min(2, "State is required"),

    gstNo: z
      .string()
      .regex(
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
        "Invalid GST number"
      ),

    panNo: z
      .string()
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number")
      .optional(),

    contactNo: z
      .string()
      .regex(/^[0-9]{10}$/, "Invalid phone number")
      .optional(),
  }),
});