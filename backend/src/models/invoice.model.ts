import mongoose, { Document, Schema, Types } from "mongoose";

/* =========================
   Invoice Status
========================= */

export type InvoiceStatus = "draft" | "pending" | "paid" | "overdue";

/* =========================
   Invoice Item Interface
========================= */

export interface IInvoiceItem {
  productCode: string;
  productName: string;
  hsnCode: string;
  uom: string;

  qty: number;
  rate: number;

  grossAmt: number;

  discPercent: number;
  discAmt: number;

  taxableValue: number;

  gstPercent: number;

  sgstPercent: number;
  cgstPercent: number;
  igstPercent: number;

  sgstAmt: number;
  cgstAmt: number;
  igstAmt: number;

  beforeTax: number;
  afterTax: number;

  totalAmt: number;
}

/* =========================
   Invoice Interface
========================= */

export interface IInvoice extends Document {
  userId: Types.ObjectId;

  billNo: string;
  billDate: Date;
  challanNo?: string;

  partyId?: Types.ObjectId;

  partyCode: string;
  partyName: string;
  partyAddress: string;
  partyState: string;
  partyGstNo: string;
  partyPanNo?: string;
  partyContactNo?: string;

  isSameState: boolean;

  items: IInvoiceItem[];

  subtotal: number;
  totalDiscount: number;

  beforeTaxTotal: number;

  totalSgst: number;
  totalCgst: number;
  totalIgst: number;

  totalGst: number;

  grandTotal: number;

  notes?: string;

  status: InvoiceStatus;

  createdAt: Date;
  updatedAt: Date;
}

/* =========================
   Invoice Item Schema
========================= */

const itemSchema = new Schema<IInvoiceItem>(
  {
    productCode: { type: String, trim: true, default: "" },
    productName: { type: String, trim: true, default: "" },
    hsnCode: { type: String, trim: true, default: "" },
    uom: { type: String, trim: true, default: "" },

    qty: { type: Number, default: 0, min: 0 },
    rate: { type: Number, default: 0, min: 0 },

    grossAmt: { type: Number, default: 0 },

    discPercent: { type: Number, default: 0 },
    discAmt: { type: Number, default: 0 },

    taxableValue: { type: Number, default: 0 },

    gstPercent: { type: Number, default: 18 },

    sgstPercent: { type: Number, default: 0 },
    cgstPercent: { type: Number, default: 0 },
    igstPercent: { type: Number, default: 0 },

    sgstAmt: { type: Number, default: 0 },
    cgstAmt: { type: Number, default: 0 },
    igstAmt: { type: Number, default: 0 },

    beforeTax: { type: Number, default: 0 },
    afterTax: { type: Number, default: 0 },

    totalAmt: { type: Number, default: 0 },
  },
  { _id: false }
);

/* =========================
   Invoice Schema
========================= */

const invoiceSchema = new Schema<IInvoice>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    billNo: {
      type: String,
      required: true,
      trim: true,
    },

    billDate: {
      type: Date,
      required: true,
    },

    challanNo: {
      type: String,
      default: "",
    },

    partyId: {
      type: Schema.Types.ObjectId,
      ref: "Party",
    },

    partyCode: { type: String, default: "" },
    partyName: { type: String, default: "" },
    partyAddress: { type: String, default: "" },
    partyState: { type: String, default: "" },
    partyGstNo: { type: String, default: "" },
    partyPanNo: { type: String, default: "" },
    partyContactNo: { type: String, default: "" },

    isSameState: {
      type: Boolean,
      default: true,
    },

    items: {
      type: [itemSchema],
      default: [],
    },

    subtotal: { type: Number, default: 0 },

    totalDiscount: { type: Number, default: 0 },

    beforeTaxTotal: { type: Number, default: 0 },

    totalSgst: { type: Number, default: 0 },
    totalCgst: { type: Number, default: 0 },
    totalIgst: { type: Number, default: 0 },

    totalGst: { type: Number, default: 0 },

    grandTotal: { type: Number, default: 0 },

    notes: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["draft", "pending", "paid", "overdue"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

/* =========================
   Indexes
========================= */

invoiceSchema.index({ userId: 1, billNo: 1 }, { unique: true });
invoiceSchema.index({ userId: 1, billDate: -1 });

/* =========================
   Model Export
========================= */

export const Invoice = mongoose.model<IInvoice>("Invoice", invoiceSchema);
