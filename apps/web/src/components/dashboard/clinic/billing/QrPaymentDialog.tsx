import { CheckCircle2 } from "lucide-react"

import Modal from "@/components/ui/Modal"
import { LoadingSpinner } from "@/components/ui/LoadingStates"
import { formatCurrency } from "@/lib/format"
import type { InvoiceResponse, SePayPaymentStatusResponse } from "@/types"

import QrPaymentStatus from "./QrPaymentStatus"

interface QrPaymentDialogProps {
  invoice: InvoiceResponse
  warning: string | null
  status?: SePayPaymentStatusResponse
  hasFailed: boolean
  isRequesting: boolean
  onClose: () => void
}

export default function QrPaymentDialog({ invoice, warning, status, hasFailed, isRequesting, onClose }: QrPaymentDialogProps) {
  const isPaid = invoice.status === "Paid" || status?.status === "Paid"

  return (
    <Modal title={isPaid ? "Thanh toán thành công" : "QR thanh toán SePay"} onClose={onClose}>
      <div className="grid gap-4 text-center">
        {isPaid ? (
          <div className="mx-auto grid size-24 place-items-center rounded-full bg-po-success-soft text-po-success ring-8 ring-po-success-soft/60">
            <CheckCircle2 className="size-14" />
          </div>
        ) : isRequesting || !invoice.qrCodeUrl ? (
          <div className="mx-auto grid size-56 place-items-center rounded-2xl border border-po-border">
            <LoadingSpinner />
          </div>
        ) : (
          <img src={invoice.qrCodeUrl} alt={`QR thanh toán ${invoice.invoiceCode}`} className="mx-auto size-56 rounded-2xl border border-po-border object-contain p-3" />
        )}
        <div>
          <p className="text-sm font-bold text-po-text">{invoice.invoiceCode}</p>
          <p className="mt-2 rounded-2xl bg-po-primary-soft px-4 py-2 font-mono text-base font-extrabold text-po-primary">
            {invoice.paymentReference ?? "-"}
          </p>
          <p className="mt-1 text-xs text-po-text-muted">{invoice.bankCode ?? "-"} · {invoice.bankAccountNo ?? "-"}</p>
          <p className="mt-2 text-lg font-extrabold text-po-primary">{formatCurrency(invoice.finalAmount)}</p>
        </div>
        {isPaid ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-full bg-po-success px-5 text-sm font-bold text-white transition hover:bg-po-success/90"
          >
            Xong
          </button>
        ) : (
          <>
            {warning ? <p className="rounded-2xl bg-po-warning-soft px-3 py-2 text-xs font-semibold text-po-warning">{warning}</p> : null}
            <QrPaymentStatus status={status} hasFailed={hasFailed} />
          </>
        )}
      </div>
    </Modal>
  )
}
