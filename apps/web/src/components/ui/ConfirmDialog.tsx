import Modal from "@/components/ui/Modal"
import { cn } from "@/lib/utils"

const CONFIRM_BUTTONS = {
  danger: "bg-po-danger hover:bg-po-danger/90",
  warning: "bg-po-warning hover:bg-po-warning/90",
  primary: "bg-po-primary hover:bg-po-primary-hover",
}

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: keyof typeof CONFIRM_BUTTONS
  isLoading?: boolean
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  variant = "primary",
  isLoading = false,
}: ConfirmDialogProps) {
  if (!isOpen) return null

  return (
    <Modal title={title} description={description} onClose={onClose} isBusy={isLoading} className="w-[min(420px,100%)]">
      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="inline-flex h-10 items-center rounded-full border border-po-border bg-white px-5 text-sm font-semibold text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-text disabled:opacity-60"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isLoading}
          className={cn(
            "inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold text-white transition disabled:opacity-60",
            CONFIRM_BUTTONS[variant],
          )}
        >
          {isLoading ? "Đang xử lý..." : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
