import { useQuery } from "@tanstack/react-query"

import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { queryKeys } from "@/lib/queryKeys"
import {
  getBillingSummaryApi,
  getInvoiceByAppointmentApi,
  getInvoiceByOrderApi,
  getPendingManualRefundsApi,
  getReconciliationApi,
  getUnpaidAgingApi,
} from "@/services/clinic-billing.service"

/** How long a transfer may wait before it is marked as urgent. */
export const ALERT_AFTER_MINUTES = 15

const useBillingKeys = () => {
  const { clinicId } = useCurrentClinic()
  return { clinicId, keys: queryKeys.clinic(clinicId).billing }
}

export function useBillingSummary({ enabled = true } = {}) {
  const { clinicId, keys } = useBillingKeys()
  return useQuery({ queryKey: keys.summary, queryFn: () => getBillingSummaryApi(clinicId), enabled })
}

/** The API sorts by age, oldest first, so a short page would leave out the invoices of today. */
export function useUnpaidInvoices() {
  const { clinicId, keys } = useBillingKeys()
  return useQuery({ queryKey: keys.unpaid, queryFn: () => getUnpaidAgingApi(clinicId, { page: 1, pageSize: 200 }) })
}

export function usePendingRefunds() {
  const { clinicId, keys } = useBillingKeys()
  return useQuery({ queryKey: keys.refunds, queryFn: () => getPendingManualRefundsApi(clinicId, { page: 1, pageSize: 20 }) })
}

export function useTransfers(
  { limit, includeMatched, alertAfterMinutes = ALERT_AFTER_MINUTES }: { limit: number; includeMatched: boolean; alertAfterMinutes?: number },
  { enabled = true } = {},
) {
  const { clinicId, keys } = useBillingKeys()
  const filters = { limit, includeMatched, alertAfterMinutes }
  return useQuery({ queryKey: keys.transfers(filters), queryFn: () => getReconciliationApi(clinicId, filters), enabled })
}

/** The invoice in force; a cancelled one does not count. */
export function useInvoiceOfAppointment(appointmentId: string) {
  const { clinicId, keys } = useBillingKeys()
  return useQuery({
    queryKey: keys.invoiceOfAppointment(appointmentId),
    queryFn: () => getInvoiceByAppointmentApi(clinicId, appointmentId),
  })
}

export function useInvoiceOfOrder(orderId: string) {
  const { clinicId, keys } = useBillingKeys()
  return useQuery({ queryKey: keys.invoiceOfOrder(orderId), queryFn: () => getInvoiceByOrderApi(clinicId, orderId) })
}
