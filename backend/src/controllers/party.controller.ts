import { Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { partyService } from "../services/party.service";
import { sendSuccess } from "../utils/apiResponse";
import { HttpStatusCode } from "../config/http.config";
import { AuthRequest } from "../@types";

/* =========================
   Get All Parties
========================= */

export const getAllParties = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    const parties = await partyService.getAll(userId);

    return sendSuccess({
      res,
      message: "Parties fetched",
      data: { parties },
    });
  }
);

/* =========================
   Create Party
========================= */

export const createParty = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    const party = await partyService.create(userId, req.body);

    return sendSuccess({
      res,
      message: "Party created",
      data: { party },
      statusCode: HttpStatusCode.CREATED,
    });
  }
);

/* =========================
   Update Party
========================= */

export const updateParty = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    const party = await partyService.update(
      userId,
      req.params.id as string,
      req.body
    );

    return sendSuccess({
      res,
      message: "Party updated",
      data: { party },
    });
  }
);

/* =========================
   Delete Party
========================= */

export const deleteParty = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.user!.userId;

    await partyService.delete(userId, req.params.id as string);

    return sendSuccess({
      res,
      message: "Party deleted",
    });
  }
);
