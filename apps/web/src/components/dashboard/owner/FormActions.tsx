interface FormActionsProps {
  submitLabel: string
  busyLabel?: string
  isBusy: boolean
  isIncomplete?: boolean
  onCancel: () => void
}

/** The last row of a form in a dialog. */
export default function FormActions({ submitLabel, busyLabel = "Đang xử lý...", isBusy, isIncomplete = false, onCancel }: FormActionsProps) {
  return (
    <div className="mt-2 flex flex-wrap justify-end gap-3">
      <button
        type="button"
        onClick={onCancel}
        disabled={isBusy}
        className="inline-flex h-11 items-center rounded-full border border-po-border bg-white px-6 text-sm font-semibold text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-text disabled:opacity-60"
      >
        Hủy
      </button>
      <button
        type="submit"
        disabled={isBusy || isIncomplete}
        className="inline-flex h-11 items-center gap-2 rounded-full bg-po-primary px-6 text-sm font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
      >
        {isBusy ? busyLabel : submitLabel}
      </button>
    </div>
  )
}
