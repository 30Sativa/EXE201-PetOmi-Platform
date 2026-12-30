import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef } from "react"
import { toast } from "sonner"

import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { paymentMethodLabel } from "@/lib/clinicDisplay"
import { formatCurrency } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { getSePayPaymentStatusApi, payInvoiceApi, requestSePayPaymentApi } from "@/services/clinic-billing.service"
import type { InvoiceResponse, ManualPaymentMethod } from "@/types"

/** One message for each invoice, whether this cashier, a colleague or the bank reported the payment. */
function announcePayment(invoice: InvoiceResponse, method: string | null, amount: number | null) {
  toast.success(`Hóa đơn ${invoice.invoiceCode} đã thanh toán.`, {
    id: `paid-${invoice.id}`,
    description: `${paymentMethodLabel(method)} · ${formatCurrency(amount ?? invoice.finalAmount)}`,
  })
}

/**
 * Everything about getting an invoice paid. While `isQrOpen` and a QR code waits for its transfer, the API is asked
 * again and again; that goes on after a reload, because the code belongs to the invoice.
 */
export function useInvoicePayment(invoice: InvoiceResponse, { isQrOpen }: { isQrOpen: boolean }) {
  const queryClient = useQueryClient()
  const { clinicId } = useCurrentClinic()
  const isUnpaid = invoice.status === "Unpaid"

  const pay = useClinicMutation({
    mutationFn: ({ method, amount }: { method: ManualPaymentMethod; amount: number }) =>
      payInvoiceApi(clinicId, invoice.id, { paymentMethod: method, paidAmount: amount }),
    failure: "Không thể ghi nhận thanh toán.",
    onSuccess: (_, { method, amount }) => announcePayment(invoice, method, amount),
  })

  const requestQr = useClinicMutation({
    mutationFn: () => requestSePayPaymentApi(clinicId, invoice.id),
    failure: "Không thể tạo QR SePay.",
  })

  const qrStatus = useQuery({
    queryKey: queryKeys.clinic(clinicId).billing.qrStatus(invoice.id),
    queryFn: () => getSePayPaymentStatusApi(clinicId, invoice.id),
    enabled: isQrOpen && isUnpaid && invoice.qrCodeUrl !== null,
    staleTime: 0,
    refetchInterval: ({ state }) => (state.data?.isFinal ? false : 2000),
  })

  // The status says only that it is paid. How, stands in the invoice.
  const isSettled = isUnpaid && Boolean(qrStatus.data?.isFinal)
  useEffect(() => {
    if (isSettled) void queryClient.invalidateQueries({ queryKey: queryKeys.clinic(clinicId).all })
  }, [clinicId, isSettled, queryClient])

  const wasUnpaid = useRef(isUnpaid)
  useEffect(() => {
    if (wasUnpaid.current && invoice.status === "Paid") announcePayment(invoice, invoice.paymentMethod, invoice.paidAmount)
    wasUnpaid.current = isUnpaid
  }, [invoice, isUnpaid])

  return { pay, requestQr, qrStatus }
}
