import { useState } from "react"

import ComposeInvoiceForm from "@/components/dashboard/clinic/billing/ComposeInvoiceForm"
import QrPaymentStatus from "@/components/dashboard/clinic/billing/QrPaymentStatus"
import UnpricedItems from "@/components/dashboard/clinic/billing/UnpricedItems"
import QueryState from "@/components/dashboard/clinic/QueryState"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import { SelectField, TextField } from "@/components/ui/fields"
import StatusBadge from "@/components/ui/StatusBadge"
import { useInvoiceOfAppointment } from "@/hooks/useBillingQueries"
import { useInvoicePayment } from "@/hooks/useInvoicePayment"
import { usePaymentWarning } from "@/hooks/usePaymentWarning"
import { invoiceStatusLabel, paymentMethodLabel } from "@/lib/clinicDisplay"
import { formatCurrency } from "@/lib/format"
import { parseWholeNumber } from "@/lib/parseInput"
import type { InvoiceResponse, ManualPaymentMethod } from "@/types"

/** The invoice of a visit for those who examine and take the money in one place. */
export default function VisitInvoice({ appointmentId }: { appointmentId: string }) {
  const invoiceQuery = useInvoiceOfAppointment(appointmentId)

  return (
    <QueryState query={invoiceQuery} errorTitle="Chưa tải được hóa đơn">
      {(invoice) =>
        invoice ? (
          <InvoiceSummary key={invoice.id} invoice={invoice} />
        ) : (
          <ComposeInvoiceForm appointmentId={appointmentId} notes="Auto-compose từ phiếu khám" />
        )
      }
    </QueryState>
  )
}

function InvoiceSummary({ invoice }: { invoice: InvoiceResponse }) {
  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-po-border bg-white px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-po-text-subtle">Mã hóa đơn</p>
            <p className="mt-1 text-lg font-extrabold text-po-text">{invoice.invoiceCode}</p>
          </div>
          <StatusBadge variant={invoice.status === "Paid" ? "success" : "warning"} label={invoiceStatusLabel(invoice.status)} />
        </div>
        <p className="mt-4 text-3xl font-extrabold text-po-text">{formatCurrency(invoice.finalAmount)}</p>
        <div className="mt-4 grid gap-2 empty:hidden">
          <UnpricedItems items={invoice.items} />
        </div>
      </div>
      <InvoicePayment invoice={invoice} />
    </div>
  )
}

function InvoicePayment({ invoice }: { invoice: InvoiceResponse }) {
  const { pay, requestQr, qrStatus } = useInvoicePayment(invoice, { isQrOpen: true })
  const paymentWarning = usePaymentWarning(invoice)
  const [method, setMethod] = useState<ManualPaymentMethod>("Cash")
  const [amountText, setAmountText] = useState(String(invoice.finalAmount))
  const [amountError, setAmountError] = useState<string>()
  const [dialog, setDialog] = useState<"pay" | "qr" | null>(null)
  const closeDialog = () => setDialog(null)
  const amount = parseWholeNumber(amountText)
  const withWarning = (question: string) => [question, paymentWarning].filter(Boolean).join(" ")

  if (invoice.status === "Paid") {
    return (
      <p className="rounded-2xl bg-po-success-soft px-4 py-3 text-sm font-semibold text-po-success">
        Hóa đơn đã thanh toán · {paymentMethodLabel(invoice.paymentMethod)}.
      </p>
    )
  }

  return (
    <>
      <form
        className="grid gap-3 rounded-2xl bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70"
        onSubmit={(event) => {
          event.preventDefault()
          const error = amount === null
            ? "Nhập số tiền, ví dụ 200.000."
            : amount < invoice.finalAmount ? `Phải thu từ ${formatCurrency(invoice.finalAmount)}.` : undefined
          setAmountError(error)
          if (!error) setDialog("pay")
        }}
      >
        <SelectField
          label="Phương thức"
          value={method}
          onValueChange={(value) => setMethod(value as ManualPaymentMethod)}
          options={[
            { value: "Cash", label: "Tiền mặt" },
            { value: "BankTransfer", label: "Chuyển khoản thủ công" },
          ]}
        />
        <TextField label="Số tiền thu" inputMode="numeric" value={amountText} error={amountError} onChange={(event) => setAmountText(event.target.value)} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="inline-flex h-10 items-center rounded-full bg-po-success px-5 text-sm font-semibold text-white transition hover:bg-po-success/90">
            Ghi nhận thu tiền
          </button>
          <button
            type="button"
            onClick={() => setDialog("qr")}
            className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-po-primary ring-1 ring-po-border/80 transition hover:bg-po-primary-soft"
          >
            {invoice.qrCodeUrl ? "Tạo lại QR SePay" : "Tạo QR SePay"}
          </button>
        </div>
        {invoice.qrCodeUrl ? (
          <>
            <img src={invoice.qrCodeUrl} alt={`QR thanh toán ${invoice.invoiceCode}`} className="mx-auto max-h-72 rounded-2xl bg-white p-3 ring-1 ring-po-border/80" />
            <p className="mx-auto rounded-2xl bg-po-primary-soft px-4 py-2 font-mono text-base font-extrabold text-po-primary">{invoice.paymentReference ?? "-"}</p>
            <QrPaymentStatus status={qrStatus.data} hasFailed={qrStatus.isError} />
          </>
        ) : null}
      </form>

      {dialog === "pay" && amount !== null ? (
        <ConfirmDialog
          isOpen
          onClose={closeDialog}
          onConfirm={() => pay.mutate({ method, amount }, { onSettled: closeDialog })}
          title="Ghi nhận thu tiền"
          description={withWarning(`Xác nhận hóa đơn ${invoice.invoiceCode} đã thu ${formatCurrency(amount)} bằng ${paymentMethodLabel(method).toLowerCase()}?`)}
          confirmLabel="Xác nhận đã thu"
          variant="warning"
          isLoading={pay.isPending}
        />
      ) : null}
      {dialog === "qr" ? (
        <ConfirmDialog
          isOpen
          onClose={closeDialog}
          onConfirm={() => requestQr.mutate(undefined, { onSettled: closeDialog })}
          title="Tạo QR SePay"
          description={withWarning(`Tạo yêu cầu thanh toán SePay cho hóa đơn ${invoice.invoiceCode} với số tiền ${formatCurrency(invoice.finalAmount)}?`)}
          confirmLabel="Tạo QR"
          variant="warning"
          isLoading={requestQr.isPending}
        />
      ) : null}
    </>
  )
}
