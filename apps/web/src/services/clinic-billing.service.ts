import { nullIfNotFound } from "@/lib/apiError"
import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type {
  AutoComposeInvoiceRequest,
  BillingDashboardSummaryResponse,
  BillingRevenueTrendResponse,
  CreateOrderRequest,
  InvoiceAgingItemResponse,
  InvoiceResponse,
  ManualPaymentMethod,
  OrderResponse,
  PendingManualRefundItemResponse,
  SePayPaymentStatusResponse,
  SePayReconciliationItemResponse,
} from "@/types"

export const getBillingSummaryApi = async (clinicId: string): Promise<BillingDashboardSummaryResponse> => {
  const response = await api.get("/invoices/billing-summary", { params: { clinicId } })
  return unwrapResponse<BillingDashboardSummaryResponse>(response)
}

export const getBillingRevenueTrendApi = async (
  clinicId: string,
  range: { fromDate?: string; toDate?: string },
): Promise<BillingRevenueTrendResponse> => {
  const response = await api.get("/invoices/billing-revenue-trend", { params: { clinicId, ...range } })
  return unwrapResponse<BillingRevenueTrendResponse>(response)
}

export const getInvoiceByAppointmentApi = async (
  clinicId: string,
  appointmentId: string,
): Promise<InvoiceResponse | null> => {
  const response = await nullIfNotFound(api.get(`/invoices/by-appointment/${appointmentId}`, { params: { clinicId } }))
  return response && unwrapResponse<InvoiceResponse>(response)
}

export const getInvoiceByOrderApi = async (clinicId: string, orderId: string): Promise<InvoiceResponse | null> => {
  const response = await nullIfNotFound(api.get(`/invoices/by-order/${orderId}`, { params: { clinicId } }))
  return response && unwrapResponse<InvoiceResponse>(response)
}

export const createOrderApi = async (data: CreateOrderRequest): Promise<OrderResponse> => {
  const response = await api.post("/orders", data)
  return unwrapResponse<OrderResponse>(response)
}

export const autoComposeInvoiceApi = async (
  clinicId: string,
  data: AutoComposeInvoiceRequest,
): Promise<InvoiceResponse> => {
  const response = await api.post("/invoices/auto-compose", data, { params: { clinicId } })
  return unwrapResponse<InvoiceResponse>(response)
}

export const payInvoiceApi = async (
  clinicId: string,
  invoiceId: string,
  data: { paymentMethod: ManualPaymentMethod; paidAmount: number },
): Promise<void> => {
  await api.post(`/invoices/${invoiceId}/pay`, data, { params: { clinicId } })
}

/** Puts a QR code on the invoice. Asking again gives the same transfer content, so a printed code stays valid. */
export const requestSePayPaymentApi = async (clinicId: string, invoiceId: string): Promise<void> => {
  await api.post(`/invoices/${invoiceId}/sepay/payment-request`, {}, { params: { clinicId } })
}

export const getSePayPaymentStatusApi = async (
  clinicId: string,
  invoiceId: string,
): Promise<SePayPaymentStatusResponse> => {
  const response = await api.get(`/invoices/${invoiceId}/sepay/payment-status`, { params: { clinicId } })
  return unwrapResponse<SePayPaymentStatusResponse>(response)
}

export const cancelInvoiceApi = async (clinicId: string, invoiceId: string, cancelReason: string): Promise<void> => {
  await api.post(`/invoices/${invoiceId}/cancel`, { cancelReason }, { params: { clinicId } })
}

export const getUnpaidAgingApi = async (
  clinicId: string,
  page: { page: number; pageSize: number },
): Promise<InvoiceAgingItemResponse[]> => {
  const response = await api.get("/invoices/unpaid-aging", { params: { clinicId, ...page } })
  return unwrapResponse<InvoiceAgingItemResponse[]>(response)
}

export const getPendingManualRefundsApi = async (
  clinicId: string,
  page: { page: number; pageSize: number },
): Promise<PendingManualRefundItemResponse[]> => {
  const response = await api.get("/invoices/manual-refunds/pending", { params: { clinicId, ...page } })
  return unwrapResponse<PendingManualRefundItemResponse[]>(response)
}

export const confirmManualRefundApi = async (clinicId: string, invoiceId: string, refundNote: string): Promise<void> => {
  await api.post(`/invoices/${invoiceId}/refund-confirmation`, { refundNote }, { params: { clinicId } })
}

export interface TransferFilters {
  limit: number
  includeMatched: boolean
  alertAfterMinutes: number
}

export const getReconciliationApi = async (
  clinicId: string,
  filters: TransferFilters,
): Promise<SePayReconciliationItemResponse[]> => {
  const response = await api.get("/invoices/sepay/reconciliation", { params: { clinicId, ...filters } })
  return unwrapResponse<SePayReconciliationItemResponse[]>(response)
}

export const manualMatchSePayApi = async (
  clinicId: string,
  paymentTransactionId: string,
  data: { invoiceId: string; reviewNote: string | null },
): Promise<void> => {
  await api.post(`/invoices/sepay/reconciliation/${paymentTransactionId}/manual-match`, data, { params: { clinicId } })
}

export const dismissSePayApi = async (
  clinicId: string,
  paymentTransactionId: string,
  reviewNote: string,
): Promise<void> => {
  await api.post(`/invoices/sepay/reconciliation/${paymentTransactionId}/dismiss`, { reviewNote }, { params: { clinicId } })
}
