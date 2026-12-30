import { CalendarCheck, CalendarCog, X } from "lucide-react"

import StatusBadge from "@/components/ui/StatusBadge"
import { canStillChange } from "@/lib/appointments"
import { appointmentStatusLabel, appointmentStatusVariant, appointmentTypeLabel } from "@/lib/clinicDisplay"
import { formatDate, formatTime } from "@/lib/format"
import type { AppointmentListItemResponse } from "@/types"

interface OwnerAppointmentCardProps {
  appointment: AppointmentListItemResponse
  petName: string
  onCancel: () => void
  onReschedule: () => void
}

export default function OwnerAppointmentCard({ appointment, petName, onCancel, onReschedule }: OwnerAppointmentCardProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-po-border bg-white px-4 py-4">
      <div className="flex items-start gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
          <CalendarCheck className="size-5" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-po-text">{petName}</p>
            <StatusBadge
              variant={appointmentStatusVariant(appointment.status)}
              label={appointmentStatusLabel(appointment.status)}
            />
            {appointment.isWalkIn ? (
              <span className="rounded-full bg-po-accent-soft px-2.5 py-0.5 text-xs font-medium text-po-accent">
                Đến trực tiếp
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-po-text-muted">{appointmentTypeLabel(appointment.appointmentType)}</p>
          <p className="mt-2 text-xs text-po-text-subtle">
            {formatDate(appointment.appointmentDate, { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}
            {" · "}
            {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
          </p>
        </div>
      </div>

      {canStillChange(appointment) ? (
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={onReschedule}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-po-border px-3 text-xs font-semibold text-po-primary transition hover:border-po-primary hover:bg-po-primary-soft"
          >
            <CalendarCog className="size-3" />
            Đổi lịch
          </button>
          <button
            onClick={onCancel}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-po-border px-3 text-xs font-semibold text-po-danger transition hover:border-po-danger hover:bg-po-danger-soft"
          >
            <X className="size-3" />
            Hủy
          </button>
        </div>
      ) : null}
    </div>
  )
}
