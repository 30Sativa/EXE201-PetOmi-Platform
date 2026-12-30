import { CheckCircle2, CreditCard } from "lucide-react"

import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import QueryState from "@/components/dashboard/clinic/QueryState"
import EmptyState from "@/components/ui/EmptyState"
import { useTransfers } from "@/hooks/useBillingQueries"
import { formatCurrency, formatDateTime } from "@/lib/format"

/** The latest transfers that paid an invoice. One with a wrong amount belongs to the reconciliation. */
export default function QrPaymentHistory() {
  const transfers = useTransfers({ limit: 50, includeMatched: true })

  return (
    <ClinicPanel title="Lịch sử thanh toán" description="Giao dịch SePay đã khớp hóa đơn gần nhất.">
      <QueryState query={transfers} errorTitle="Chưa tải được giao dịch">
        {(items) => {
          const payments = items.filter((item) => item.status === "Matched").slice(0, 8)
          if (payments.length === 0) {
            return <EmptyState icon={CreditCard} title="Chưa có lịch sử" description="Thanh toán SePay đã khớp hóa đơn sẽ xuất hiện ở đây." className="py-8" />
          }

          return (
            <div className="grid gap-2">
              {payments.map((payment) => (
                <div key={payment.paymentTransactionId} className="rounded-2xl bg-po-success-soft/45 p-3 ring-1 ring-po-success/15">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-po-text">{payment.invoiceCode ?? payment.referenceCode ?? "SePay"}</p>
                      <p className="mt-1 text-xs font-semibold text-po-text-muted">{formatDateTime(payment.transactionDate)}</p>
                    </div>
                    <CheckCircle2 className="size-5 shrink-0 text-po-success" />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="truncate text-xs text-po-text-subtle">{payment.referenceCode ?? payment.providerTransactionId}</p>
                    <p className="shrink-0 text-sm font-extrabold text-po-success">{formatCurrency(payment.transferAmount)}</p>
                  </div>
                </div>
              ))}
            </div>
          )
        }}
      </QueryState>
    </ClinicPanel>
  )
}
