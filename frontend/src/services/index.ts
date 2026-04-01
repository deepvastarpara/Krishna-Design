import api from "./api";
import { ApiResponse, AuthResponse, LoginFormData, RegisterFormData, Party, Product, Invoice, DashboardData } from "../types";

export const authService = {
  register: async (data: RegisterFormData) => (await api.post<ApiResponse<AuthResponse>>("/auth/register", data)).data,
  login: async (data: LoginFormData) => (await api.post<ApiResponse<AuthResponse>>("/auth/login", data)).data,
  logout: async () => (await api.post<ApiResponse>("/auth/logout")).data,
  getMe: async () => (await api.get<ApiResponse<{ user: AuthResponse["user"] }>>("/auth/me")).data,
  refreshToken: async () => (await api.post<ApiResponse<{ accessToken: string }>>("/auth/refresh-token")).data,
  forgotPassword: async (email: string) => (await api.post<ApiResponse>("/auth/forgot-password", { email })).data,
  verifyOtp: async (email: string, otp: string) => (await api.post<ApiResponse>("/auth/verify-otp", { email, otp })).data,
  resetPassword: async (email: string, otp: string, newPassword: string) => (await api.post<ApiResponse>("/auth/reset-password", { email, otp, newPassword })).data,
};

export const partyService = {
  getAll: async () => (await api.get<ApiResponse<{ parties: Party[] }>>("/parties")).data,
  create: async (data: Partial<Party>) => (await api.post<ApiResponse<{ party: Party }>>("/parties", data)).data,
  update: async (id: string, data: Partial<Party>) => (await api.put<ApiResponse<{ party: Party }>>(`/parties/${id}`, data)).data,
  delete: async (id: string) => (await api.delete<ApiResponse>(`/parties/${id}`)).data,
};

export const productService = {
  getAll: async () => (await api.get<ApiResponse<{ products: Product[] }>>("/products")).data,
  create: async (data: Partial<Product>) => (await api.post<ApiResponse<{ product: Product }>>("/products", data)).data,
  update: async (id: string, data: Partial<Product>) => (await api.put<ApiResponse<{ product: Product }>>(`/products/${id}`, data)).data,
  delete: async (id: string) => (await api.delete<ApiResponse>(`/products/${id}`)).data,
};

export const invoiceService = {
  getDashboard: async () => (await api.get<ApiResponse<DashboardData>>("/invoices/dashboard")).data,
  getAll: async (status?: string) => (await api.get<ApiResponse<{ invoices: Invoice[] }>>(`/invoices${status ? `?status=${status}` : ""}`)).data,
  getById: async (id: string) => (await api.get<ApiResponse<{ invoice: Invoice }>>(`/invoices/${id}`)).data,
  create: async (data: Partial<Invoice>) => (await api.post<ApiResponse<{ invoice: Invoice }>>("/invoices", data)).data,
  updateStatus: async (id: string, status: string) => (await api.patch<ApiResponse<{ invoice: Invoice }>>(`/invoices/${id}/status`, { status })).data,
  delete: async (id: string) => (await api.delete<ApiResponse>(`/invoices/${id}`)).data,
};

export const userService = {
  updateProfile: async (data: { firstName?: string; lastName?: string; email?: string }) =>
    (await api.put<ApiResponse<{ user: AuthResponse["user"] }>>("/user/profile", data)).data,
  updateCompany: async (data: any) =>
    (await api.put<ApiResponse<{ user: AuthResponse["user"] }>>("/user/company", data)).data,
  changePassword: async (data: { currentPassword: string; newPassword: string }) =>
    (await api.put<ApiResponse>("/user/change-password", data)).data,
};