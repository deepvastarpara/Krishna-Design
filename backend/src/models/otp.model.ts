import mongoose, { Schema, Model } from "mongoose";
import bcrypt from "bcryptjs";

/* =========================
   OTP Base Interface
========================= */

export interface IOtp {
  email: string;
  otpHash: string;
  expiresAt: Date;
  isUsed: boolean;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}

/* =========================
   OTP Document Methods
========================= */

export interface IOtpMethods {
  compareOtp(candidate: string): Promise<boolean>;
}

/* =========================
   OTP Model Type
========================= */

type OtpModel = Model<IOtp, {}, IOtpMethods>;

/* =========================
   OTP Schema
========================= */

const otpSchema = new Schema<IOtp, OtpModel, IOtpMethods>(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      index: true,
    },

    otpHash: {
      type: String,
      required: [true, "OTP hash is required"],
    },

    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index (auto delete after expiration)
    },

    isUsed: {
      type: Boolean,
      default: false,
      index: true,
    },

    attempts: {
      type: Number,
      default: 0,
      max: [5, "Too many failed attempts"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

/* =========================
   Instance Methods
========================= */

otpSchema.methods.compareOtp = async function (
  candidate: string
): Promise<boolean> {
  return bcrypt.compare(candidate, this.otpHash);
};

/* =========================
   Model Export
========================= */

export const Otp =
  mongoose.models.Otp ||
  mongoose.model<IOtp, OtpModel>("Otp", otpSchema);