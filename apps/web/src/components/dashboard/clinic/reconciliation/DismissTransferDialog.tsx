import { useState } from "react"
import { toast } from "sonner"

import DialogActions from "@/components/dashboard/clinic/DialogActions"
import { TextAreaField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { formatCurrency, formatShortId } from "@/lib/format"
import { dismissSePayApi } from "@/services/clinic-billing.service"
import type { SePayReconciliationItemResponse } from "@/types"

interface DismissTransferDialogProps {
  transfer: SePayReconciliationItemResponse
  onClose: () => void
}

export default function DismissTransferDialog({ transfer, onClose }: DismissTransferDialogProps) {
  const { clinicId } = useCurrentClinic()
  const [reason, setReason] = useState("")
  const dismissal = useClinicMutation({
    mutationFn: () => dismissSePayApi(clinicId, transfer.paymentTransactionId, reason.trim()),
    failure: "Không thể bỏ qua giao dịch.",
    onSuccess: () => {
      toast.success("Đã bỏ qua giao dịch.")
      onClose()
    },
  })

  return (
    <Modal
      title="Bỏ qua giao dịch"
      description={`${formatCurrency(transfer.transferAmount)} · ${transfer.referenceCode ?? formatShortId(transfer.paymentTransactionId)}`}
      isBusy={dismissal.isPending}
      onClose={onClose}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          dismissal.mutate()
        }}
      >
        <TextAreaField label="Lý do bỏ qua" rows={4} value={reason} onChange={(event) => setReason(event.target.value)} />
        <DialogActions
          submitLabel="Bỏ qua"
          busyLabel="Đang lưu..."
          isBusy={dismissal.isPending}
          isDisabled={!reason.trim()}
          isDanger
          onCancel={onClose}
        />
      </form>
    </Modal>
  )
}
