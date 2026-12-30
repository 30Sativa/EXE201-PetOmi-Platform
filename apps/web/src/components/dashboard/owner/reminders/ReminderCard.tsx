import { Bell, BellOff, X } from "lucide-react"

import StatusBadge from "@/components/ui/StatusBadge"
import { formatDateTime } from "@/lib/format"
import { reminderStatusLabel, reminderStatusVariant, reminderTypeLabel } from "@/lib/petDisplay"
import { cn } from "@/lib/utils"
import type { ReminderResponse } from "@/types"

interface ReminderCardProps {
  reminder: ReminderResponse
  petName?: string
  isToggling: boolean
  onToggle: () => void
  onDismiss: () => void
}

export default function ReminderCard({ reminder, petName, isToggling, onToggle, onDismiss }: ReminderCardProps) {
  const isDismissed = reminder.status.toLowerCase() === "dismissed"

  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-4 rounded-2xl border px-4 py-4 transition",
        isDismissed
          ? "border-po-border bg-po-surface-muted opacity-70"
          : "border-po-border bg-white",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-2xl",
            isDismissed
              ? "bg-po-border text-po-text-subtle"
              : "bg-po-primary-soft text-po-primary",
          )}
        >
          {isDismissed ? <BellOff className="size-5" /> : <Bell className="size-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-po-text">{reminder.title}</p>
            <StatusBadge
              variant={reminderStatusVariant(reminder.status)}
              label={reminderStatusLabel(reminder.status)}
            />
          </div>
          {reminder.message && (
            <p className="mt-0.5 text-xs text-po-text-muted">{reminder.message}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-po-text-subtle">
            <span>{reminderTypeLabel(reminder.reminderType)}</span>
            {petName && (
              <>
                <span>·</span>
                <span>Thú cưng: {petName}</span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-po-text-subtle">
            ⏰ {formatDateTime(reminder.remindAt)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={reminder.isEnabled}
          aria-label={reminder.isEnabled ? "Tắt nhắc nhở" : "Bật nhắc nhở"}
          title={reminder.isEnabled ? "Tắt nhắc nhở" : "Bật nhắc nhở"}
          onClick={onToggle}
          disabled={isToggling || isDismissed}
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-po-primary/40",
            reminder.isEnabled ? "bg-po-success" : "bg-po-border",
            (isToggling || isDismissed) && "cursor-not-allowed opacity-50",
          )}
        >
          <span
            className={cn(
              "inline-block size-5 transform rounded-full bg-white shadow-sm transition-transform duration-200",
              reminder.isEnabled ? "translate-x-[22px]" : "translate-x-[2px]",
            )}
          />
        </button>
        {!isDismissed && (
          <button
            onClick={onDismiss}
            className="grid size-8 place-items-center rounded-full border border-po-border text-po-text-subtle transition hover:border-po-danger hover:bg-po-danger-soft hover:text-po-danger"
            title="Bỏ qua nhắc nhở"
            aria-label={`Bỏ qua nhắc nhở ${reminder.title}`}
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
