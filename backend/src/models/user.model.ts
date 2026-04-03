import mongoose, { Document, Schema, HydratedDocument } from "mongoose";
import bcrypt from "bcryptjs";

/* =========================
   Company Interface
========================= */

interface ICompany {
  name: string;
  logo?: string;
  address?: string;
  gstin?: string;
  stateCode?: string;
  state?: string;
  phone?: string;
  invoicePrefix: string;
  invoiceCounter: number;
  bankName?: string;
  bankAccountNo?: string;
  bankIfsc?: string;
  termsConditions?: string;
}

/* =========================
   User Interface
========================= */

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  refreshToken?: string;
  company: ICompany;
  createdAt: Date;
  updatedAt: Date;

  comparePassword(candidatePassword: string): Promise<boolean>;
  fullName(): string;
}

/* =========================
   Schema
========================= */

const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
      index: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    refreshToken: {
      type: String,
      select: false,
    },

    company: {
      name: {
        type: String,
        default: "",
        trim: true,
      },

      logo: {
        type: String,
        default: "",
      },

      address: {
        type: String,
        default: "",
        trim: true,
      },

      gstin: {
        type: String,
        default: "",
        uppercase: true,
        trim: true,
        match: [
          /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[A-Z0-9]{1}Z[A-Z0-9]{1}$/,
          "Invalid GSTIN format",
        ],
      },

      stateCode: {
        type: String,
        default: "",
      },

      state: {
        type: String,
        default: "",
      },

      phone: {
        type: String,
        default: "",
        maxlength: 15,
      },

      invoicePrefix: {
        type: String,
        default: "INV",
        uppercase: true,
      },

      invoiceCounter: {
        type: Number,
        default: 0,
      },

      bankName: {
        type: String,
        default: "",
      },

      bankAccountNo: {
        type: String,
        default: "",
      },

      bankIfsc: {
        type: String,
        default: "",
      },

      termsConditions: {
        type: String,
        default:
          "Goods Once Sold will not be taken back or exchanged and our responsibility ceases when goods leaves our factory/godown.\nWe are not responsible for breakage and shortage during transit.\nWe are not responsible for payment to unauthorised person.\nAny complaint regarding goods should be brought to our notice in written within 2 days.\nSubject to local Jurisdiction.",
      },
    },
  },
  {
    timestamps: true,
  }
);

/* =========================
   Password Hash Middleware
========================= */

userSchema.pre("save", async function (this: HydratedDocument<IUser>) {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

/* =========================
   Compare Password
========================= */

userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

/* =========================
   Full Name Helper
========================= */

userSchema.methods.fullName = function (): string {
  return `${this.firstName} ${this.lastName}`;
};

/* =========================
   Hide Sensitive Fields
========================= */

userSchema.methods.toJSON = function () {
  const obj = this.toObject();

  delete obj.password;
  delete obj.refreshToken;

  return obj;
};

/* =========================
   Model Export
========================= */

export const User = mongoose.model<IUser>("User", userSchema);
