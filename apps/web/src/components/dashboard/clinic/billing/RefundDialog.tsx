import { useState } from "react"
import { toast } from "sonner"

import DialogActions from "@/components/dashboard/clinic/DialogActions"
import { TextAreaField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { formatCurrency } from "@/lib/format"
import { confirmManualRefundApi } from "@/services/clinic-billing.service"
import type { PendingManualRefundItemResponse } from "@/types"

export default function RefundDialog({ refund, onClose }: { refund: PendingManualRefundItemResponse; onClose: () => void }) {
  const { clinicId } = useCurrentClinic()
  const [note, setNote] = useState("")
  const mutation = useClinicMutation({
    mutationFn: () => confirmManualRefundApi(clinicId, refund.invoiceId, note.trim()),
    failure: "Không thể xác nhận hoàn tiền.",
    onSuccess: () => {
      toast.success("Đã xác nhận hoàn tiền thủ công.")
      onClose()
    },
  })

  return (
    <Modal
      title="Xác nhận hoàn tiền"
      description={`${refund.invoiceCode} · ${formatCurrency(refund.paidAmount ?? refund.finalAmount)}`}
      isBusy={mutation.isPending}
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          mutation.mutate()
        }}
      >
        <TextAreaField label="Ghi chú hoàn tiền" rows={4} value={note} onChange={(event) => setNote(event.target.value)} />
        <DialogActions
          submitLabel="Xác nhận"
          busyLabel="Đang lưu..."
          isBusy={mutation.isPending}
          isDisabled={!note.trim()}
          isDanger
          onCancel={onClose}
        />
      </form>
    </Modal>
  )
}
