export interface Company {
  name: string;
  logo?: string;
  address?: string;
  gstin?: string;
  stateCode?: string;
  state?: string;
  phone?: string;
  invoicePrefix: string;
  invoiceCounter: number;
  bankName?: string;
  bankAccountNo?: string;
  bankIfsc?: string;
  termsConditions?: string;
}

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: Company;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface RegisterFormData { firstName: string; lastName: string; email: string; password: string; }
export interface LoginFormData { email: string; password: string; }
export interface ForgotPasswordFormData { email: string; }
export interface VerifyOtpFormData { otp: string; }
export interface ResetPasswordFormData { newPassword: string; confirmPassword: string; }

export interface Party {
  _id: string;
  code: string;
  name: string;
  address: string;
  state: string;
  gstNo: string;
  panNo?: string;
  contactNo?: string;
}

export interface Product {
  _id: string;
  code: string;
  name: string;
  hsnCode: string;
  uom: string;
  defaultRate: number;
  gstPercent: number;
}

export type InvoiceStatus = "draft" | "pending" | "paid" | "overdue";

export interface InvoiceItem {
  productCode: string;
  productName: string;
  hsnCode: string;
  uom: string;
  qty: number;
  rate: number;
  grossAmt: number;
  discAmt: number;
  discPercent: number;
  taxableValue: number; // grossAmt - discAmt
  gstPercent: number;
  sgstPercent: number;
  cgstPercent: number;
  igstPercent: number;
  sgstAmt: number;
  cgstAmt: number;
  igstAmt: number;
  beforeTax: number;
  afterTax: number;
  totalAmt: number;
}

export interface Invoice {
  _id: string;
  billNo: string;
  billDate: string;
  challanNo?: string;
  partyId?: string;
  partyCode: string;
  partyName: string;
  partyAddress: string;
  partyState: string;
  partyGstNo: string;
  partyPanNo?: string;
  partyContactNo?: string;
  isSameState: boolean;   // true = SGST+CGST, false = IGST
  items: InvoiceItem[];
  subtotal: number;
  totalDiscount: number;
  beforeTaxTotal: number;
  totalSgst: number;
  totalCgst: number;
  totalIgst: number;
  totalGst: number;
  grandTotal: number;
  notes?: string;
  status: InvoiceStatus;
  createdAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  paidCount: number;
  pendingAmt: number;
  pendingCount: number;
  overdueCount: number;
  draftCount: number;
}

export interface DashboardData {
  stats: DashboardStats;
  monthlyRevenue: Record<string, number>;
  trends: { created: Record<string, number>; paid: Record<string, number> };
  statusBreakdown: { paid: number; pending: number; overdue: number; draft: number };
  recent: Invoice[];
}

export const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
  "Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka",
  "Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram",
  "Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
  "Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu",
  "Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"
];

export const UOM_OPTIONS = ["Nos","Kg","Gm","Ltr","Mtr","Set","Box","Pair","Sqft","Sqmtr","Pc","Dozen","Bundle"];
export const GST_OPTIONS = [0, 5, 12, 18, 28];