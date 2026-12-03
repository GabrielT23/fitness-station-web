import Cookies from "js-cookie";
import { setupAPIClient } from "../libs/api";

const api = setupAPIClient();

export type BillingStatus = "OK" | "UNPAID_WARNING" | "BLOCKED";
export type InvoiceStatus = "UNPAID" | "OVERDUE" | "PAID" | "CANCELLED";

export interface UserInvoice {
  id: string;
  amount: number;
  dueDate: string;
  paidAt?: string | null;
  status: InvoiceStatus;
  referenceMonth: string;
  plan: { name: string; value: number };
}

export interface PixPaymentResult {
  paymentId: number;
  qrCode: string;
  qrCodeBase64: string;
  ticketUrl: string;
  expiresAt: string;
}

export interface MyProfile {
  cpf: string | null;
  email: string | null;
}

export async function checkBillingStatus(): Promise<BillingStatus> {
  const { data } = await api.get<{ status: BillingStatus }>("/invoices/billing-check");
  return data.status;
}

export async function getMyInvoices(): Promise<UserInvoice[]> {
  const userId = Cookies.get("userId");
  const { data } = await api.get<UserInvoice[]>(`/invoices/user/${userId}`);
  return data;
}

export async function createPixPayment(invoiceId: string, cpf: string, email: string): Promise<PixPaymentResult> {
  const { data } = await api.post<PixPaymentResult>(`/payments/pix/${invoiceId}`, { cpf, email });
  return data;
}

export async function getMyProfile(): Promise<MyProfile> {
  const { data } = await api.get<MyProfile>("/users/me");
  return data;
}

export async function updateMyProfile(payload: { cpf?: string; email?: string }): Promise<void> {
  await api.patch("/users/me", payload);
}
