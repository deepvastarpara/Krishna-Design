import { Party } from "../models/party.model";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";

export class PartyService {

  /* =========================
     Get All Parties
  ========================= */

  async getAll(userId: string) {
    return Party.find({ userId }).sort({ createdAt: -1 });
  }

  /* =========================
     Create Party
  ========================= */

  async create(userId: string, data: any) {

    const existing = await Party.findOne({
      userId,
      code: data.code,
    });

    if (existing) {
      throw new AppError(
        "Party code already exists",
        409,
        ErrorCode.PARTY_ALREADY_EXISTS
      );
    }

    const party = await Party.create({
      userId,
      ...data,
    });

    return party;
  }

  /* =========================
     Update Party
  ========================= */

  async update(userId: string, partyId: string, data: any) {

    const party = await Party.findOneAndUpdate(
      { _id: partyId, userId },
      { $set: data },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!party) {
      throw AppError.notFound(
        "Party not found",
        ErrorCode.PARTY_NOT_FOUND
      );
    }

    return party;
  }

  /* =========================
     Delete Party
  ========================= */

  async delete(userId: string, partyId: string) {

    const party = await Party.findOneAndDelete({
      _id: partyId,
      userId,
    });

    if (!party) {
      throw AppError.notFound(
        "Party not found",
        ErrorCode.PARTY_NOT_FOUND
      );
    }

    return true;
  }
}

export const partyService = new PartyService();