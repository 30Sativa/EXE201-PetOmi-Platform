import { ReceiptText, RotateCcw } from "lucide-react"
import { useState, type ReactNode } from "react"

import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import QueryState from "@/components/dashboard/clinic/QueryState"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { useBillingSummary, usePendingRefunds, useUnpaidInvoices } from "@/hooks/useBillingQueries"
import { invoiceSourceLabel } from "@/lib/clinicDisplay"
import { formatCurrency, formatDate, formatShortId } from "@/lib/format"
import type { InvoiceAgingItemResponse } from "@/types"

import RefundDialog from "./RefundDialog"

interface BillingQueueProps {
  onOpenInvoice: (invoice: InvoiceAgingItemResponse) => void
}

/** What waits for the cashier: unpaid invoices, and money that has to be given back by hand. */
export default function BillingQueue({ onOpenInvoice }: BillingQueueProps) {
  const { data: summary } = useBillingSummary()
  const unpaid = useUnpaidInvoices()
  const refunds = usePendingRefunds()
  const [refundId, setRefundId] = useState<string | null>(null)
  const refund = refunds.data?.find((item) => item.invoiceId === refundId)

  return (
    <ClinicPanel
      title="Hàng đợi thu ngân"
      description="Các việc cần xử lý trong ca trực."
      action={
        summary ? <StatusBadge variant="warning" label={`${summary.unpaidInvoiceCount + summary.pendingManualRefundCount} việc`} /> : null
      }
    >
      <div className="grid content-start gap-4">
        <QueueSection title="Chưa thanh toán" total={summary?.unpaidInvoiceCount} shown={unpaid.data?.length} countClassName="bg-po-warning-soft text-po-warning">
          <QueryState query={unpaid} errorTitle="Chưa tải được hóa đơn chưa thu">
            {(invoices) =>
              invoices.length === 0 ? (
                <EmptyState icon={ReceiptText} title="Không có công nợ" description="Các hóa đơn trong hàng đợi đã được xử lý." className="py-8" />
              ) : (
                <div className="grid gap-3">
                  {invoices.map((invoice) => (
                    <div key={invoice.invoiceId} className="rounded-2xl bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-po-text">{invoice.invoiceCode}</p>
                          <p className="mt-1 text-xs font-medium text-po-text-muted">
                            {invoiceSourceLabel(invoice.invoiceSource)}
                            {invoice.appointmentId ? ` · lịch ${formatShortId(invoice.appointmentId)}` : ""}
                            {invoice.orderId ? ` · đơn ${formatShortId(invoice.orderId)}` : ""}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-extrabold text-po-primary">{formatCurrency(invoice.finalAmount)}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3 text-xs font-bold">
                        <span className="text-po-text-subtle">{formatDate(invoice.createdAt)} · {invoice.pendingDays} ngày</span>
                        <button
                          type="button"
                          aria-label={`Mở hóa đơn ${invoice.invoiceCode}`}
                          onClick={() => onOpenInvoice(invoice)}
                          className="inline-flex h-9 items-center rounded-full bg-white px-4 text-po-primary ring-1 ring-po-border/70 transition hover:bg-po-primary hover:text-white"
                        >
                          Thu tiền
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            }
          </QueryState>
        </QueueSection>

        <QueueSection title="Hoàn tiền thủ công" total={summary?.pendingManualRefundCount} shown={refunds.data?.length} countClassName="bg-po-danger-soft text-po-danger">
          <QueryState query={refunds} errorTitle="Chưa tải được yêu cầu hoàn tiền">
            {(items) =>
              items.length === 0 ? (
                <EmptyState icon={RotateCcw} title="Không có yêu cầu" description="Chưa có hóa đơn hủy cần hoàn tiền thủ công." className="py-8" />
              ) : (
                <div className="grid gap-3">
                  {items.map((item) => (
                    <div key={item.invoiceId} className="rounded-2xl bg-po-danger-soft/40 p-4 ring-1 ring-po-danger/15">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-po-text">{item.invoiceCode}</p>
                          <p className="mt-1 text-xs font-medium text-po-text-muted">{item.cancellationReason || "Đang chờ xác nhận hoàn tiền"}</p>
                        </div>
                        <p className="shrink-0 text-sm font-extrabold text-po-danger">{formatCurrency(item.paidAmount ?? item.finalAmount)}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-xs font-bold text-po-text-subtle">{item.pendingDays} ngày chờ</span>
                        <button
                          type="button"
                          onClick={() => setRefundId(item.invoiceId)}
                          className="inline-flex h-9 items-center rounded-full bg-white px-4 text-xs font-bold text-po-danger ring-1 ring-po-danger/20 transition hover:bg-po-danger hover:text-white"
                        >
                          Xác nhận
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            }
          </QueryState>
        </QueueSection>
      </div>
      {refund ? <RefundDialog key={refund.invoiceId} refund={refund} onClose={() => setRefundId(null)} /> : null}
    </ClinicPanel>
  )
}

function QueueSection({ title, total, shown = 0, countClassName, children }: {
  title: string
  total?: number
  shown?: number
  countClassName: string
  children: ReactNode
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-po-text-subtle">{title}</p>
        {total === undefined ? null : (
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${countClassName}`}>{total > shown && shown > 0 ? `${shown}/${total}` : total}</span>
        )}
      </div>
      {children}
    </div>
  )
}
