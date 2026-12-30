import { X } from "lucide-react"
import { useEffect, useId, useRef, type ReactNode } from "react"

import { cn } from "@/lib/utils"

interface ModalProps {
  title: string
  description?: string
  onClose: () => void
  /** While something is being saved the window stays, so that the result does not get lost. */
  isBusy?: boolean
  className?: string
  children: ReactNode
}

/**
 * Render it only while it is open: `{isOpen ? <WeightLogModal … /> : null}`. Its form then starts with fresh
 * values every time, without an effect that resets them.
 */
export default function Modal({ title, description, onClose, isBusy = false, className, children }: ModalProps) {
  const titleId = useId()
  const wasPressedBeside = useRef(false)
  const close = () => {
    if (!isBusy) onClose()
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isBusy) onClose()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isBusy, onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/30 p-4 animate-dialog-in"
      // Only a whole click beside the dialog closes it, not selecting text out of a field or dragging the scrollbar.
      onMouseDown={(event) => {
        wasPressedBeside.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (wasPressedBeside.current && event.target === event.currentTarget) close()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "m-auto w-[min(500px,100%)] rounded-[28px] border border-po-border bg-white p-6 shadow-2xl shadow-black/20 animate-dialog-content-in",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id={titleId} className="text-lg font-extrabold text-po-text">{title}</h3>
            {description ? <p className="mt-1 text-sm text-po-text-muted">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={close}
            disabled={isBusy}
            aria-label="Đóng"
            className="shrink-0 rounded-full p-1 text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-text disabled:opacity-40"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  )
}
