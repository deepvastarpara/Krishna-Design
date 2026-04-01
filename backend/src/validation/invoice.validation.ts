import { z } from "zod";

export const createInvoiceSchema = z.object({
  body: z.object({
    billNo: z.string().min(1),

    billDate: z.string(),

    partyCode: z.string().min(1),

    items: z.array(
      z.object({
        productCode: z.string(),

        qty: z.number().min(1),

        rate: z.number().min(0),

        discountPercent: z.number().min(0).max(100),

        gstPercent: z
          .number()
          .refine((v) => [0, 5, 12, 18, 28].includes(v)),
      })
    ).min(1, "Invoice must contain at least one item"),
  }),
});