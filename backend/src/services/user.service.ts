import { User } from "../models/user.model";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import {
  UpdateProfileInput,
  UpdateCompanyInput,
} from "../validation/user.validation";

export class UserService {
  /* =========================
     Update Profile
  ========================= */

  async updateProfile(userId: string, data: UpdateProfileInput) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);
    }

    return user;
  }

  /* =========================
     Update Company
     FIX: all company fields (including bank, state, termsConditions) are
          now handled — previously many fields were silently ignored
  ========================= */

  async updateCompany(userId: string, data: UpdateCompanyInput) {
    const updateFields: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        updateFields[`company.${key}`] = value;
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);
    }

    return user;
  }

  /* =========================
     Change Password
  ========================= */

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await User.findById(userId).select("+password");

    if (!user) {
      throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);
    }

    const isValid = await user.comparePassword(currentPassword);

    if (!isValid) {
      throw AppError.unauthorized(
        "Current password is incorrect",
        ErrorCode.USER_INVALID_CREDENTIALS
      );
    }

    const isSame = await user.comparePassword(newPassword);

    if (isSame) {
      throw AppError.badRequest(
        "New password must be different from your current password",
        ErrorCode.PASSWORD_SAME_AS_OLD
      );
    }

    user.password = newPassword;
    await user.save();

    return user;
  }
}

export const userService = new UserService();
