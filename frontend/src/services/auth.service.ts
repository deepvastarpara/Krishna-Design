import api from "./api";
import { ApiResponse, AuthResponse, LoginFormData, RegisterFormData } from "../types";

export const authService = {
  register: async (data: RegisterFormData) => {
    const response = await api.post<ApiResponse<AuthResponse>>("/auth/register", data);
    return response.data;
  },

  login: async (data: LoginFormData) => {
    const response = await api.post<ApiResponse<AuthResponse>>("/auth/login", data);
    return response.data;
  },

  logout: async () => {
    const response = await api.post<ApiResponse>("/auth/logout");
    return response.data;
  },

  getMe: async () => {
    const response = await api.get<ApiResponse<{ user: AuthResponse["user"] }>>("/auth/me");
    return response.data;
  },

  refreshToken: async () => {
    const response = await api.post<ApiResponse<{ accessToken: string }>>("/auth/refresh-token");
    return response.data;
  },

  forgotPassword: async (email: string) => {
    const response = await api.post<ApiResponse>("/auth/forgot-password", { email });
    return response.data;
  },

  verifyOtp: async (email: string, otp: string) => {
    const response = await api.post<ApiResponse>("/auth/verify-otp", { email, otp });
    return response.data;
  },

  resetPassword: async (email: string, otp: string, newPassword: string) => {
    const response = await api.post<ApiResponse>("/auth/reset-password", {
      email,
      otp,
      newPassword,
    });
    return response.data;
  },
};