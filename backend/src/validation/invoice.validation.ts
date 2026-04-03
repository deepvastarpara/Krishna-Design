import { z } from "zod";

/* =========================
   Create Invoice
========================= */
export const createInvoiceSchema = z.object({
  body: z.object({
    billDate: z.string().min(1, "Bill date is required"),

    challanNo: z.string().optional(),

    partyId: z.string().min(1, "Party is required"),

    isSameState: z.boolean(),

    items: z
      .array(
        z.object({
          productCode: z.string().min(1, "Product code is required"),

          qty: z.coerce.number().min(1, "Quantity must be at least 1"),

          rate: z.coerce.number().min(0, "Rate cannot be negative").optional(),

          discPercent: z.coerce
            .number()
            .min(0, "Discount cannot be negative")
            .max(100, "Discount cannot exceed 100%")
            .optional(),
        })
      )
      .min(1, "Invoice must contain at least one item"),

    notes: z.string().max(500).optional(),

    status: z.enum(["draft", "pending"]).optional(),
  }),
});

/* =========================
   Update Invoice Status
========================= */
export const updateInvoiceStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Invoice ID is required"),
  }),
  body: z.object({
    status: z.enum(["draft", "pending", "paid", "overdue"]),
  }),
});

/* =========================
   Inferred Types
========================= */
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>["body"];

export type UpdateInvoiceStatusInput = z.infer<
  typeof updateInvoiceStatusSchema
>["body"];
