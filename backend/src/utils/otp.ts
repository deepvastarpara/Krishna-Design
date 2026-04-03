import crypto from "crypto";
import bcrypt from "bcryptjs";

/**
 * Generate a cryptographically random 6-digit OTP
 */
export const generateOtp = (): string => {
  // Generate a number between 100000 and 999999
  const otp = crypto.randomInt(100000, 999999);
  return otp.toString();
};

/**
 * Hash an OTP before storing it in the database
 */
export const hashOtp = async (otp: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
};
