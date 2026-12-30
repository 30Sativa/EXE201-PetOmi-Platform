import { Bell } from "lucide-react"

import { cn } from "@/lib/utils"

const REMIND_BEFORE_CHOICES = [
  { minutes: 15, label: "15 phút trước" },
  { minutes: 30, label: "30 phút trước" },
  { minutes: 60, label: "1 giờ trước" },
  { minutes: 120, label: "2 giờ trước" },
  { minutes: 1440, label: "1 ngày trước" },
]

interface ReminderPreferenceRowProps {
  label: string
  description: string
  isEnabled: boolean
  remindBeforeMinutes: number
  hasChanged: boolean
  isSaving: boolean
  onChange: (change: { isEnabled?: boolean; remindBeforeMinutes?: number }) => void
  onSave: () => void
}

export default function ReminderPreferenceRow(props: ReminderPreferenceRowProps) {
  const { label, description, isEnabled, remindBeforeMinutes, hasChanged, isSaving, onChange, onSave } = props

  return (
    <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-po-border bg-white p-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={isEnabled}
          aria-label={label}
          title={isEnabled ? "Tắt nhắc nhở" : "Bật nhắc nhở"}
          onClick={() => onChange({ isEnabled: !isEnabled })}
          disabled={isSaving}
          className={cn(
            "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border transition",
            isEnabled
              ? "border-po-success bg-po-success-soft text-po-success"
              : "border-po-border bg-po-surface-muted text-po-text-subtle",
          )}
        >
          <Bell className="size-3.5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className={cn("text-sm font-bold", isEnabled ? "text-po-text" : "text-po-text-muted")}>{label}</p>
          <p className="mt-0.5 text-xs text-po-text-muted">{description}</p>
          {isEnabled ? (
            <label className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-po-text-muted">
              Nhắc trước:
              <select
                value={remindBeforeMinutes}
                onChange={(event) => onChange({ remindBeforeMinutes: Number(event.target.value) })}
                disabled={isSaving}
                className="h-8 rounded-full border border-po-border bg-white px-3 text-xs text-po-text focus:border-po-primary focus:outline-none focus:ring-1 focus:ring-po-primary/20"
              >
                {REMIND_BEFORE_CHOICES.map((choice) => (
                  <option key={choice.minutes} value={choice.minutes}>{choice.label}</option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={onSave}
        disabled={isSaving || !hasChanged}
        aria-label={`Lưu ${label}`}
        className={cn(
          "shrink-0 rounded-full border bg-white px-4 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40",
          hasChanged ? "border-po-primary text-po-primary hover:bg-po-primary/10" : "border-po-border text-po-text-muted",
        )}
      >
        Lưu
      </button>
    </div>
  )
}
