import { Link2Off } from "lucide-react"

import StatusBadge from "@/components/ui/StatusBadge"
import { isOpenTransfer, transferStatusLabel } from "@/lib/clinicDisplay"
import { formatCompactCurrency, formatCurrency, formatDateTime } from "@/lib/format"
import type { SePayReconciliationItemResponse } from "@/types"

interface TransferRowProps {
  transfer: SePayReconciliationItemResponse
  onMatch: () => void
  onDismiss: () => void
}

export default function TransferRow({ transfer, onMatch, onDismiss }: TransferRowProps) {
  const isOpen = isOpenTransfer(transfer)

  return (
    <article className="rounded-[22px] bg-po-surface-muted/45 p-3 ring-1 ring-po-border/70 transition hover:bg-white hover:shadow-sm hover:shadow-orange-100/70">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="min-w-0">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p className="truncate text-sm font-extrabold text-po-text">{transfer.referenceCode ?? transfer.providerTransactionId}</p>
            <StatusBadge variant={statusVariant(transfer)} label={transferStatusLabel(transfer.status)} />
            {transfer.needsAttention ? <StatusBadge variant="danger" label="Cần kiểm tra" /> : null}
          </div>
          <p className="mt-1 truncate text-xs font-medium text-po-text-muted">{transfer.transferContent ?? "Không có nội dung chuyển khoản"}</p>
          <p className="mt-2 text-xs font-semibold text-po-text-subtle">
            {formatDateTime(transfer.transactionDate)}
            {isOpen ? ` · chờ ${transfer.pendingMinutes} phút` : ""}
          </p>
          {transfer.reviewNote ? (
            <p className="mt-3 rounded-2xl bg-white px-3 py-2 text-xs text-po-text-muted ring-1 ring-po-border/70">{transfer.reviewNote}</p>
          ) : null}
        </div>

        <div className="grid gap-3 lg:min-w-56 lg:justify-items-end">
          <div className="text-left lg:text-right">
            <p className="text-lg font-extrabold text-po-text" title={formatCurrency(transfer.transferAmount)}>
              {formatCompactCurrency(transfer.transferAmount)}
            </p>
            <p className="mt-1 text-xs text-po-text-muted">
              {transfer.invoiceCode ? `${transfer.invoiceCode} · ${formatCompactCurrency(transfer.invoiceFinalAmount)}` : "Chưa gắn hóa đơn"}
            </p>
          </div>
          {isOpen ? (
            <div className="flex flex-wrap gap-2 lg:justify-end">
              {transfer.transferType.toLowerCase() === "in" ? (
                <button
                  type="button"
                  onClick={onMatch}
                  className="inline-flex h-9 items-center rounded-full bg-po-primary-soft px-4 text-xs font-bold text-po-primary transition hover:bg-po-primary hover:text-white active:translate-y-px"
                >
                  Khớp thủ công
                </button>
              ) : null}
              <button
                type="button"
                onClick={onDismiss}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-po-danger-soft px-4 text-xs font-bold text-po-danger transition hover:bg-po-danger hover:text-white active:translate-y-px"
              >
                <Link2Off className="size-3.5" />
                Bỏ qua
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  )
}

function statusVariant(transfer: SePayReconciliationItemResponse) {
  if (transfer.needsAttention) return "danger"
  if (transfer.status === "Matched") return "success"
  return isOpenTransfer(transfer) ? "warning" : "default"
}
