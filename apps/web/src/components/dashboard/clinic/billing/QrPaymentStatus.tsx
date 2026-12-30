import { CheckCircle2 } from "lucide-react"

import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { SePayPaymentStatusResponse } from "@/types"

const TONES: Record<string, string> = {
  Paid: "border-po-success/30 bg-po-success-soft text-po-success",
  ReceivedUnmatched: "border-po-warning/30 bg-po-warning-soft text-po-warning",
  AmountMismatch: "border-po-danger/30 bg-po-danger-soft text-po-danger",
}

interface QrPaymentStatusProps {
  status?: SePayPaymentStatusResponse
  /** The last question to the API failed. The next one follows by itself. */
  hasFailed: boolean
}

export default function QrPaymentStatus({ status, hasFailed }: QrPaymentStatusProps) {
  const isPaid = status?.status === "Paid"

  return (
    <div
      role="status"
      className={cn(
        "mx-auto w-full max-w-md rounded-2xl border px-4 py-3 text-left",
        TONES[status?.status ?? ""] ?? "border-po-border bg-po-surface-muted text-po-text-muted",
      )}
    >
      <div className="flex items-start gap-3">
        {isPaid ? <CheckCircle2 className="mt-0.5 size-5 shrink-0" /> : null}
        <div className="min-w-0">
          <p className="text-sm font-extrabold">{status?.message ?? "Đang chờ thanh toán."}</p>
          <p className="mt-1 text-xs font-semibold">
            {status?.receivedAmount != null
              ? `Đã nhận ${formatCurrency(status.receivedAmount)} / cần thu ${formatCurrency(status.finalAmount)}`
              : hasFailed
                ? "Mất kết nối, đang thử lại."
                : isPaid ? null : "Tự động kiểm tra mỗi 2 giây."}
          </p>
        </div>
      </div>
    </div>
  )
}
