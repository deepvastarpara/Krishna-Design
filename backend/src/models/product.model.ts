import mongoose, { Schema, Model } from "mongoose";

/* =========================
   Product Interface
========================= */

export interface IProduct {
  userId: mongoose.Types.ObjectId;
  code: string;
  name: string;
  hsnCode: string;
  uom: string;
  defaultRate: number;
  gstPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

type ProductModel = Model<IProduct>;

/* =========================
   Schema
========================= */

const productSchema = new Schema<IProduct, ProductModel>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    hsnCode: {
      type: String,
      required: true,
      trim: true,
    },

    uom: {
      type: String,
      default: "Nos",
      trim: true,
    },

    defaultRate: {
      type: Number,
      default: 0,
      min: 0,
    },

    gstPercent: {
      type: Number,
      required: true,
      enum: [0, 5, 12, 18, 28],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

/* =========================
   Index
========================= */

productSchema.index({ userId: 1, code: 1 }, { unique: true });

/* =========================
   Model
========================= */

export const Product =
  mongoose.models.Product ||
  mongoose.model<IProduct, ProductModel>("Product", productSchema);
