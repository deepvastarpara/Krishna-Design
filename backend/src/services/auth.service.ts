import { User } from "../models/user.model";
import { Otp } from "../models/otp.model";
import { AppError } from "../utils/appError";
import { ErrorCode } from "../enums/error-code.enums";
import { HttpStatusCode } from "../config/http.config";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { generateOtp, hashOtp } from "../utils/otp";
import { sendOtpEmail } from "../utils/email";
import { appConfig } from "../config/app.config";
import {
  RegisterInput,
  LoginInput,
  ForgotPasswordInput,
  VerifyOtpInput,
  ResetPasswordInput,
} from "../validation/auth.validation";

export class AuthService {
  /* =========================
     Register User
  ========================= */

  async register(data: RegisterInput) {
    const { firstName, lastName, email, password } = data;

    const existingUser = await User.findOne({ email }).lean();

    if (existingUser) {
      throw AppError.conflict(
        "An account with this email already exists",
        ErrorCode.USER_ALREADY_EXISTS
      );
    }

    const user = await User.create({ firstName, lastName, email, password });

    const accessToken = signAccessToken({ userId: user.id, email: user.email });
    const refreshToken = signRefreshToken({
      userId: user.id,
      email: user.email,
    });

    user.refreshToken = refreshToken;
    await user.save();

    return { user, accessToken, refreshToken };
  }

  /* =========================
     Login User
  ========================= */

  async login(data: LoginInput) {
    const { email, password } = data;

    const user = await User.findOne({ email }).select(
      "+password +refreshToken"
    );

    if (!user) {
      throw new AppError(
        "Invalid email or password",
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.USER_INVALID_CREDENTIALS
      );
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new AppError(
        "Invalid email or password",
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.USER_INVALID_CREDENTIALS
      );
    }

    const accessToken = signAccessToken({ userId: user.id, email: user.email });
    const refreshToken = signRefreshToken({
      userId: user.id,
      email: user.email,
    });

    user.refreshToken = refreshToken;
    await user.save();

    return { user, accessToken, refreshToken };
  }

  /* =========================
     Refresh Tokens
  ========================= */

  async refreshTokens(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);

    const user = await User.findById(payload.userId).select("+refreshToken");

    if (!user || user.refreshToken !== refreshToken) {
      throw new AppError(
        "Invalid refresh token",
        HttpStatusCode.UNAUTHORIZED,
        ErrorCode.AUTH_REFRESH_TOKEN_INVALID
      );
    }

    const newAccessToken = signAccessToken({
      userId: user.id,
      email: user.email,
    });
    const newRefreshToken = signRefreshToken({
      userId: user.id,
      email: user.email,
    });

    user.refreshToken = newRefreshToken;
    await user.save();

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  /* =========================
     Logout User
  ========================= */

  async logout(userId: string) {
    await User.findByIdAndUpdate(userId, { $unset: { refreshToken: "" } });
  }

  /* =========================
     Get Profile
  ========================= */

  async getProfile(userId: string) {
    const user = await User.findById(userId);

    if (!user) {
      throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);
    }

    return user;
  }

  /* =========================
     Forgot Password — Send OTP
  ========================= */

  async forgotPassword(data: ForgotPasswordInput) {
    const { email } = data;

    const user = await User.findOne({ email });

    if (!user) {
      throw new AppError(
        "No account found with this email address.",
        HttpStatusCode.NOT_FOUND,
        ErrorCode.USER_NOT_FOUND
      );
    }

    // Rate limit: 1 OTP request per minute
    const recentOtp = await Otp.findOne({ email }).sort({ createdAt: -1 });

    if (recentOtp && Date.now() - recentOtp.createdAt.getTime() < 60 * 1000) {
      throw new AppError(
        "Please wait before requesting another OTP.",
        HttpStatusCode.TOO_MANY_REQUESTS,
        ErrorCode.OTP_RATE_LIMIT
      );
    }

    await Otp.deleteMany({ email });

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);
    const expiresAt = new Date(
      Date.now() + appConfig.otp.EXPIRES_IN_MINUTES * 60 * 1000
    );

    await Otp.create({ email, otpHash, expiresAt });

    try {
      await sendOtpEmail({ to: email, otp, firstName: user.firstName });
    } catch {
      await Otp.deleteMany({ email });
      throw new AppError(
        "Failed to send OTP email. Please try again.",
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        ErrorCode.OTP_SEND_FAILED
      );
    }

    return { message: "OTP sent to your email address." };
  }

  /* =========================
     Verify OTP
  ========================= */

  async verifyOtp(data: VerifyOtpInput) {
    const { email, otp } = data;

    const otpRecord = await Otp.findOne({ email, isUsed: false }).sort({
      createdAt: -1,
    });

    if (!otpRecord) {
      throw new AppError(
        "No OTP found. Please request a new one.",
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.OTP_NOT_FOUND
      );
    }

    if (new Date() > otpRecord.expiresAt) {
      await Otp.deleteMany({ email });
      throw new AppError(
        "OTP has expired. Please request a new one.",
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.OTP_EXPIRED
      );
    }

    const isValid = await otpRecord.compareOtp(otp);

    if (!isValid) {
      otpRecord.attempts += 1;

      if (otpRecord.attempts >= 5) {
        await Otp.deleteMany({ email });
        throw new AppError(
          "Too many incorrect attempts. Please request a new OTP.",
          HttpStatusCode.BAD_REQUEST,
          ErrorCode.OTP_INVALID
        );
      }

      await otpRecord.save();

      throw new AppError(
        `Incorrect OTP. ${5 - otpRecord.attempts} attempt(s) remaining.`,
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.OTP_INVALID
      );
    }

    // FIX: mark OTP as verified so resetPassword can confirm the step was completed
    otpRecord.isUsed = true;
    await otpRecord.save();

    return { message: "OTP verified successfully." };
  }

  /* =========================
     Reset Password
  ========================= */

  async resetPassword(data: ResetPasswordInput) {
    const { email, otp, newPassword } = data;

    // FIX: query isUsed: true — only allow reset after verifyOtp has been called
    const otpRecord = await Otp.findOne({ email, isUsed: true }).sort({
      createdAt: -1,
    });

    if (!otpRecord) {
      throw new AppError(
        "OTP not verified. Please complete the verification step first.",
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.OTP_NOT_FOUND
      );
    }

    if (new Date() > otpRecord.expiresAt) {
      await Otp.deleteMany({ email });
      throw new AppError(
        "OTP expired. Please start the reset process again.",
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.OTP_EXPIRED
      );
    }

    const isValid = await otpRecord.compareOtp(otp);

    if (!isValid) {
      throw new AppError(
        "Invalid OTP.",
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.OTP_INVALID
      );
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      throw AppError.notFound("User not found", ErrorCode.USER_NOT_FOUND);
    }

    const isSamePassword = await user.comparePassword(newPassword);

    if (isSamePassword) {
      throw new AppError(
        "New password must be different from your current password.",
        HttpStatusCode.BAD_REQUEST,
        ErrorCode.PASSWORD_SAME_AS_OLD
      );
    }

    user.password = newPassword;
    user.refreshToken = undefined;
    await user.save();

    // Clean up all OTPs for this email
    await Otp.deleteMany({ email });

    return { message: "Password reset successfully. Please log in." };
  }
}

export const authService = new AuthService();
