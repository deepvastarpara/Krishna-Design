import { z } from "zod";

const VALID_GST_PERCENTS = [0, 5, 12, 18, 28] as const;

/* =========================
   Create Product
========================= */

export const createProductSchema = z.object({
  body: z.object({
    code: z.string().min(2).max(20).trim().toUpperCase(),

    name: z.string().min(2).max(100).trim(),

    hsnCode: z.string().min(4).max(10).trim(),

    uom: z.string().min(1),

    defaultRate: z.coerce.number().min(0, "Rate cannot be negative"),

    gstPercent: z.coerce
      .number()
      .refine(
        (v) =>
          VALID_GST_PERCENTS.includes(v as (typeof VALID_GST_PERCENTS)[number]),
        {
          message: `GST percent must be one of: ${VALID_GST_PERCENTS.join(", ")}`,
        }
      ),
  }),
});

/* =========================
   Update Product
========================= */

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Product ID is required"),
  }),
  body: z
    .object({
      name: z.string().min(2).max(100).trim().optional(),

      hsnCode: z.string().min(4).max(10).trim().optional(),

      uom: z.string().min(1).optional(),

      defaultRate: z.coerce
        .number()
        .min(0, "Rate cannot be negative")
        .optional(),

      gstPercent: z.coerce
        .number()
        .refine(
          (v) =>
            VALID_GST_PERCENTS.includes(
              v as (typeof VALID_GST_PERCENTS)[number]
            ),
          {
            message: `GST percent must be one of: ${VALID_GST_PERCENTS.join(", ")}`,
          }
        )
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
   Types
========================= */

export type CreateProductInput = z.infer<typeof createProductSchema>["body"];

export type UpdateProductInput = z.infer<typeof updateProductSchema>["body"];
