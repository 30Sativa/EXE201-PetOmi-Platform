import StatusBadge from "@/components/ui/StatusBadge"
import { appointmentStatusLabel, appointmentStatusVariant, appointmentTypeLabel } from "@/lib/clinicDisplay"
import { formatDate, formatTime } from "@/lib/format"
import type { AppointmentListItemResponse } from "@/types"

interface UpcomingAppointmentProps {
  appointment: AppointmentListItemResponse
  petName: string
}

export default function UpcomingAppointment({ appointment, petName }: UpcomingAppointmentProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-po-surface-muted/70 px-4 py-3 ring-1 ring-po-border/70 transition hover:bg-white hover:shadow-sm hover:shadow-orange-200/20">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-po-text">{petName}</p>
          <StatusBadge
            variant={appointmentStatusVariant(appointment.status)}
            label={appointmentStatusLabel(appointment.status)}
          />
        </div>
        <p className="mt-0.5 text-xs text-po-text-muted">{appointmentTypeLabel(appointment.appointmentType)}</p>
      </div>
      <div className="text-right">
        <p className="text-xs font-semibold text-po-text">
          {formatDate(appointment.appointmentDate, { weekday: "short", day: "2-digit", month: "2-digit" })}
        </p>
        <p className="text-xs text-po-text-muted">
          {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
        </p>
      </div>
    </div>
  )
}
