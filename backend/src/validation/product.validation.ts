import { z } from "zod";

export const createProductSchema = z.object({
  body: z.object({
    code: z
      .string()
      .min(2)
      .max(20)
      .trim()
      .toUpperCase(),

    name: z
      .string()
      .min(2)
      .max(100)
      .trim(),

    hsnCode: z
      .string()
      .min(4)
      .max(10)
      .trim(),

    uom: z
      .string()
      .min(1),

    defaultRate: z
      .number()
      .min(0),

    gstPercent: z
      .number()
      .refine((v) => [0, 5, 12, 18, 28].includes(v), {
        message: "Invalid GST percentage",
      }),
  }),
});