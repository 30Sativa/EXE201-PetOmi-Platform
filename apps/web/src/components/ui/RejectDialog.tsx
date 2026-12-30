import { useState, type FormEvent } from "react"

import Modal from "@/components/ui/Modal"
import { TextAreaField } from "@/components/ui/fields"

interface RejectDialogProps {
  title: string
  description?: string
  isBusy: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
}

/** Render it only while it is open, then every rejection starts with an empty reason. */
export default function RejectDialog({ title, description, isBusy, onClose, onConfirm }: RejectDialogProps) {
  const [reason, setReason] = useState("")

  const confirm = (event: FormEvent) => {
    event.preventDefault()
    onConfirm(reason.trim())
  }

  return (
    <Modal title={title} description={description} onClose={onClose} isBusy={isBusy}>
      <form onSubmit={confirm}>
        <TextAreaField
          label="Lý do từ chối"
          required
          rows={4}
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="VD: Giấy phép không hợp lệ, thông tin không chính xác..."
          hint="Vui lòng nhập lý do từ chối để chủ phòng khám biết."
        />
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="inline-flex h-10 items-center rounded-full border border-po-border bg-white px-5 text-sm font-semibold text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-text disabled:opacity-60"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={!reason.trim() || isBusy}
            className="inline-flex h-10 items-center rounded-full bg-po-danger px-5 text-sm font-semibold text-white transition hover:bg-po-danger/90 disabled:opacity-60"
          >
            {isBusy ? "Đang xử lý..." : "Từ chối"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
