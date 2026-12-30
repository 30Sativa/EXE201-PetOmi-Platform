import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface DialogActionsProps {
  submitLabel: string
  busyLabel?: string
  icon?: LucideIcon
  isBusy: boolean
  isDisabled?: boolean
  isDanger?: boolean
  onCancel: () => void
}

/** The last row of a dialog with a form. */
export default function DialogActions({
  submitLabel,
  busyLabel = "Đang xử lý...",
  icon: Icon,
  isBusy,
  isDisabled = false,
  isDanger = false,
  onCancel,
}: DialogActionsProps) {
  return (
    <div className="mt-5 flex justify-end gap-3">
      <button
        type="button"
        onClick={onCancel}
        disabled={isBusy}
        className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-po-text-muted transition hover:bg-po-surface-muted disabled:opacity-60"
      >
        Hủy
      </button>
      <button
        type="submit"
        disabled={isBusy || isDisabled}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition disabled:opacity-60",
          isDanger ? "bg-po-danger hover:bg-po-danger/90" : "bg-po-primary hover:bg-po-primary-hover",
        )}
      >
        {Icon ? <Icon className="size-4" /> : null}
        {isBusy ? busyLabel : submitLabel}
      </button>
    </div>
  )
}
