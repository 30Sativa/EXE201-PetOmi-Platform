import { useState } from "react"
import { toast } from "sonner"

import DialogActions from "@/components/dashboard/clinic/DialogActions"
import QueryState from "@/components/dashboard/clinic/QueryState"
import { SelectField, TextAreaField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useUnpaidInvoices } from "@/hooks/useBillingQueries"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { formatCurrency, formatDate, formatShortId } from "@/lib/format"
import { manualMatchSePayApi } from "@/services/clinic-billing.service"
import type { InvoiceAgingItemResponse, SePayReconciliationItemResponse } from "@/types"

interface MatchTransferDialogProps {
  transfer: SePayReconciliationItemResponse
  onClose: () => void
}

export default function MatchTransferDialog({ transfer, onClose }: MatchTransferDialogProps) {
  const { clinicId } = useCurrentClinic()
  const unpaid = useUnpaidInvoices()
  const [invoiceId, setInvoiceId] = useState(transfer.invoiceId ?? "")
  const [reviewNote, setReviewNote] = useState("")
  const match = useClinicMutation({
    mutationFn: () =>
      manualMatchSePayApi(clinicId, transfer.paymentTransactionId, { invoiceId, reviewNote: reviewNote.trim() || null }),
    failure: "Không thể khớp giao dịch.",
    onSuccess: () => {
      toast.success("Đã khớp giao dịch SePay.")
      onClose()
    },
  })

  return (
    <Modal
      title="Khớp giao dịch"
      description={`${formatCurrency(transfer.transferAmount)} · ${transfer.referenceCode ?? formatShortId(transfer.paymentTransactionId)}`}
      isBusy={match.isPending}
      onClose={onClose}
    >
      <QueryState query={unpaid} errorTitle="Chưa tải được hóa đơn chưa thu">
        {(invoices) => {
          const options = invoiceOptions(transfer, invoices)
          return (
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                event.preventDefault()
                match.mutate()
              }}
            >
              <SelectField
                label="Hóa đơn"
                value={invoiceId}
                onValueChange={setInvoiceId}
                placeholder="Chọn hóa đơn"
                hint={options.length === 0 ? "Không có hóa đơn chưa thu nào trong mức tiền của giao dịch này." : "Chỉ hiện hóa đơn mà số tiền chuyển đủ trả."}
                options={options}
              />
              <TextAreaField label="Ghi chú rà soát" rows={4} value={reviewNote} onChange={(event) => setReviewNote(event.target.value)} />
              <DialogActions
                submitLabel="Khớp hóa đơn"
                busyLabel="Đang khớp..."
                isBusy={match.isPending}
                isDisabled={!options.some((option) => option.value === invoiceId)}
                onCancel={onClose}
              />
            </form>
          )
        }}
      </QueryState>
    </Modal>
  )
}

/** The invoices that this transfer can pay. The one it already points to may have been paid in another way meanwhile. */
function invoiceOptions(transfer: SePayReconciliationItemResponse, invoices: InvoiceAgingItemResponse[]) {
  const options = invoices
    .filter((invoice) => invoice.finalAmount <= transfer.transferAmount)
    .map((invoice) => ({
      value: invoice.invoiceId,
      label: `${invoice.invoiceCode} · ${formatCurrency(invoice.finalAmount)} · ${formatDate(invoice.createdAt)}`,
    }))
  const isLinkedMissing = transfer.invoiceId && !invoices.some((invoice) => invoice.invoiceId === transfer.invoiceId)
  if (isLinkedMissing && transfer.invoiceId && (transfer.invoiceFinalAmount ?? 0) <= transfer.transferAmount) {
    options.unshift({ value: transfer.invoiceId, label: `${transfer.invoiceCode ?? "Hóa đơn đã gắn"} · ${formatCurrency(transfer.invoiceFinalAmount)}` })
  }
  return options
}
