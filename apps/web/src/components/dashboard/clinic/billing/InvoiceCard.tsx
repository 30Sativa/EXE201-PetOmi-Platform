import { useState } from "react"
import { toast } from "sonner"

import ConfirmDialog from "@/components/ui/ConfirmDialog"
import StatusBadge from "@/components/ui/StatusBadge"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { useInvoicePayment } from "@/hooks/useInvoicePayment"
import { usePaymentWarning } from "@/hooks/usePaymentWarning"
import { invoiceSourceLabel, invoiceStatusLabel, paymentMethodLabel } from "@/lib/clinicDisplay"
import { formatCurrency, formatDate, formatShortId } from "@/lib/format"
import { cn } from "@/lib/utils"
import { cancelInvoiceApi } from "@/services/clinic-billing.service"
import type { InvoiceResponse } from "@/types"

import QrPaymentDialog from "./QrPaymentDialog"
import UnpricedItems from "./UnpricedItems"

type InvoiceDialog = "Cash" | "BankTransfer" | "new-qr" | "qr" | "cancel"

/** An invoice at the counter with everything that can be done with it. Give it the id of the invoice as key. */
export default function InvoiceCard({ invoice }: { invoice: InvoiceResponse }) {
  const { clinicId } = useCurrentClinic()
  const [dialog, setDialog] = useState<InvoiceDialog | null>(null)
  const closeDialog = () => setDialog(null)
  const { pay, requestQr, qrStatus } = useInvoicePayment(invoice, { isQrOpen: dialog === "qr" })
  const paymentWarning = usePaymentWarning(invoice)
  const cancel = useClinicMutation({
    mutationFn: () => cancelInvoiceApi(clinicId, invoice.id, "Hủy từ quầy thu ngân clinic"),
    failure: "Không thể hủy hóa đơn.",
    onSuccess: () => toast.success("Đã hủy hóa đơn."),
  })

  const isUnpaid = invoice.status === "Unpaid"
  const amount = formatCurrency(invoice.finalAmount)
  const withWarning = (question: string) => [question, paymentWarning].filter(Boolean).join(" ")

  const openQr = () => {
    if (!invoice.qrCodeUrl) return setDialog("new-qr")
    setDialog("qr")
    // The account of the clinic can have changed since the code was made.
    requestQr.mutate()
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-po-text">{invoice.invoiceCode}</p>
            <StatusBadge variant={invoice.status === "Paid" ? "success" : isUnpaid ? "warning" : "danger"} label={invoiceStatusLabel(invoice.status)} />
          </div>
          <p className="mt-1 text-xs text-po-text-muted">
            {invoice.items.length} dòng · tạo ngày {formatDate(invoice.createdAt)}
            {invoice.status === "Paid" ? ` · ${paymentMethodLabel(invoice.paymentMethod)}` : ""}
          </p>
          <p className="mt-1 text-xs text-po-text-subtle">
            Nguồn: {invoiceSourceLabel(invoice.invoiceSource)}
            {invoice.appointmentId ? ` · Lịch ${formatShortId(invoice.appointmentId)}` : ""}
            {invoice.orderId ? ` · Đơn hàng ${formatShortId(invoice.orderId)}` : ""}
          </p>
        </div>
        <p className="text-xl font-extrabold text-po-primary">{amount}</p>
      </div>
      <div className="grid gap-2">
        {invoice.items.map((item) => (
          <div key={item.id} className="flex justify-between gap-4 rounded-2xl bg-po-surface-muted px-4 py-3 text-sm">
            <span className="font-semibold text-po-text">{item.description}</span>
            <span className="shrink-0 text-po-text-muted">{item.quantity} x {formatCurrency(item.unitPrice)}</span>
          </div>
        ))}
      </div>
      {isUnpaid ? (
        <>
          <UnpricedItems items={invoice.items} />
          <div className="flex flex-wrap gap-2">
            <CardButton label="Tiền mặt" tone="success" onClick={() => setDialog("Cash")} />
            <CardButton label="Chuyển khoản" tone="primary" onClick={() => setDialog("BankTransfer")} />
            <CardButton label={invoice.qrCodeUrl ? "Mở QR" : "Tạo QR"} tone="accent" onClick={openQr} />
            <CardButton label="Hủy" tone="danger" onClick={() => setDialog("cancel")} />
          </div>
        </>
      ) : null}

      {dialog === "Cash" || dialog === "BankTransfer" ? (
        <ConfirmDialog
          isOpen
          onClose={closeDialog}
          onConfirm={() => pay.mutate({ method: dialog, amount: invoice.finalAmount }, { onSettled: closeDialog })}
          title="Ghi nhận thanh toán"
          description={withWarning(`Xác nhận hóa đơn ${invoice.invoiceCode} đã thanh toán bằng ${paymentMethodLabel(dialog).toLowerCase()} với số tiền ${amount}?`)}
          confirmLabel="Ghi nhận thanh toán"
          variant="warning"
          isLoading={pay.isPending}
        />
      ) : null}
      {dialog === "new-qr" ? (
        <ConfirmDialog
          isOpen
          onClose={closeDialog}
          onConfirm={() => requestQr.mutate(undefined, { onSuccess: () => setDialog("qr"), onError: closeDialog })}
          title="Tạo yêu cầu SePay"
          description={withWarning(`Tạo QR thanh toán cho hóa đơn ${invoice.invoiceCode} với số tiền ${amount}?`)}
          confirmLabel="Tạo QR"
          variant="warning"
          isLoading={requestQr.isPending}
        />
      ) : null}
      {dialog === "cancel" ? (
        <ConfirmDialog
          isOpen
          onClose={closeDialog}
          onConfirm={() => cancel.mutate(undefined, { onSettled: closeDialog })}
          title="Hủy hóa đơn"
          description={`Bạn có chắc muốn hủy hóa đơn ${invoice.invoiceCode}? Hành động này sẽ ảnh hưởng doanh thu và đối soát.`}
          confirmLabel="Hủy hóa đơn"
          variant="danger"
          isLoading={cancel.isPending}
        />
      ) : null}
      {dialog === "qr" ? (
        <QrPaymentDialog
          invoice={invoice}
          warning={paymentWarning}
          status={qrStatus.data}
          hasFailed={qrStatus.isError}
          isRequesting={requestQr.isPending}
          onClose={closeDialog}
        />
      ) : null}
    </div>
  )
}

const TONES = {
  success: "bg-po-success-soft text-po-success hover:bg-po-success",
  primary: "bg-po-primary-soft text-po-primary hover:bg-po-primary",
  accent: "bg-po-accent-soft text-po-accent hover:bg-po-accent",
  danger: "bg-po-danger-soft text-po-danger hover:bg-po-danger",
}

function CardButton({ label, tone, onClick }: { label: string; tone: keyof typeof TONES; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("inline-flex h-9 items-center rounded-full px-4 text-xs font-semibold transition hover:text-white", TONES[tone])}
    >
      {label}
    </button>
  )
}
