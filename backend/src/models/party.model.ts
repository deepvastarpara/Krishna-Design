import mongoose, { Schema, Model } from "mongoose";

/* =========================
   Party Interface
========================= */

export interface IParty {
  userId: mongoose.Types.ObjectId;
  code: string;
  name: string;
  address: string;
  state: string;
  gstNo: string;
  panNo?: string;
  contactNo?: string;
  createdAt: Date;
  updatedAt: Date;
}

type PartyModel = Model<IParty>;

/* =========================
   Regex Validation
========================= */

const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const PHONE_REGEX = /^[0-9]{10}$/;

/* =========================
   Schema
========================= */

const partySchema = new Schema<IParty, PartyModel>(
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

    address: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    gstNo: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      match: [GST_REGEX, "Invalid GST number"],
    },

    panNo: {
      type: String,
      uppercase: true,
      trim: true,
      default: "",
      match: [PAN_REGEX, "Invalid PAN number"],
    },

    contactNo: {
      type: String,
      default: "",
      match: [PHONE_REGEX, "Invalid phone number"],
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

partySchema.index({ userId: 1, code: 1 }, { unique: true });

/* =========================
   Model
========================= */

export const Party =
  mongoose.models.Party ||
  mongoose.model<IParty, PartyModel>("Party", partySchema);
