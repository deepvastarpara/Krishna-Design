import { Party } from "../models/party.model";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import {
  CreatePartyInput,
  UpdatePartyInput,
} from "../validation/party.validation";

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

  async create(userId: string, data: CreatePartyInput) {
    const existing = await Party.findOne({
      userId,
      code: data.code.toUpperCase(),
      name: { $regex: new RegExp(`^${data.name}$`, "i") },
    });

    if (existing) {
      throw AppError.conflict(
        "A party with same code and name already exists",
        ErrorCode.PARTY_ALREADY_EXISTS
      );
    }

    return Party.create({ userId, ...data });
  }

  /* =========================
     Update Party
  ========================= */

  async update(userId: string, partyId: string, data: UpdatePartyInput) {
    const party = await Party.findOneAndUpdate(
      { _id: partyId, userId },
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!party) {
      throw AppError.notFound("Party not found", ErrorCode.PARTY_NOT_FOUND);
    }

    return party;
  }

  /* =========================
     Delete Party
  ========================= */

  async delete(userId: string, partyId: string) {
    const party = await Party.findOneAndDelete({ _id: partyId, userId });

    if (!party) {
      throw AppError.notFound("Party not found", ErrorCode.PARTY_NOT_FOUND);
    }

    return true;
  }
}

export const partyService = new PartyService();
