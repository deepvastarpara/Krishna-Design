import { Request } from "express";
import { JwtPayload } from "../utils/jwt";

// Extend Express Request to include authenticated user
export interface AuthRequest extends Request {
  user?: JwtPayload;
}

// User registration body type
export interface RegisterBody {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

// User login body type
export interface LoginBody {
  email: string;
  password: string;
}
