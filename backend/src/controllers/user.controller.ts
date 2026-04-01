import { Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { userService } from "../services/user.service";
import { sendSuccess } from "../utils/apiResponse";
import { AuthRequest } from "../@types";

/* =========================
   Update Profile
========================= */

export const updateProfile = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const user = await userService.updateProfile(
      req.user!.userId,
      req.body
    );

    return sendSuccess({
      res,
      message: "Profile updated successfully",
      data: { user },
    });
  }
);

/* =========================
   Update Company
========================= */

export const updateCompany = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const user = await userService.updateCompany(
      req.user!.userId,
      req.body
    );

    return sendSuccess({
      res,
      message: "Company updated successfully",
      data: { user },
    });
  }
);

/* =========================
   Change Password
========================= */

export const changePassword = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const { currentPassword, newPassword } = req.body;

    const user = await userService.changePassword(
      req.user!.userId,
      currentPassword,
      newPassword
    );

    return sendSuccess({
      res,
      message: "Password changed successfully",
      data: { user },
    });
  }
);