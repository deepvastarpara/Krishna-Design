import { User } from "../models/user.model";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";

export class UserService {
  async updateProfile(userId: string, data: {
    firstName?: string;
    lastName?: string;
    email?: string;
  }) {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!user) throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);
    return user;
  }

  async updateCompany(userId: string, data: {
    name?: string;
    logo?: string;
    address?: string;
    gstin?: string;
    phone?: string;
    invoicePrefix?: string;
  }) {
    const updateFields: any = {};
    Object.entries(data).forEach(([k, v]) => {
      if (v !== undefined) updateFields[`company.${k}`] = v;
    });

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true }
    );
    if (!user) throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);
    return user;
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await User.findById(userId).select("+password");
    if (!user) throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);

    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) throw AppError.unauthorized("Current password is incorrect", ErrorCode.USER_INVALID_CREDENTIALS);

    user.password = newPassword;
    await user.save();
    return user;
  }
}

export const userService = new UserService();