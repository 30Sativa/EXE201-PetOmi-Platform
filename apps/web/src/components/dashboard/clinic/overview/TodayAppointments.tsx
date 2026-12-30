import { CalendarClock } from "lucide-react"
import { Link } from "react-router-dom"

import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import QueryState from "@/components/dashboard/clinic/QueryState"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import type { useClinicAppointments } from "@/hooks/useClinicQueries"
import { appointmentStatusKey, appointmentStatusLabel, appointmentStatusVariant, appointmentTypeLabel } from "@/lib/clinicDisplay"
import { formatShortId, formatTime } from "@/lib/format"
import type { AppointmentListItemResponse } from "@/types"

interface TodayAppointmentsProps {
  appointments: ReturnType<typeof useClinicAppointments>
  canExamine: boolean
}

export default function TodayAppointments({ appointments, canExamine }: TodayAppointmentsProps) {
  return (
    <ClinicPanel
      title="Lịch hôm nay"
      description="Ưu tiên xác nhận, check-in và mở phiếu khám."
      action={
        <Link
          to="/dashboard/clinic/appointments"
          className="inline-flex h-10 items-center rounded-full bg-po-primary px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-primary-hover active:translate-y-0"
        >
          Xem lịch hẹn
        </Link>
      }
    >
      <QueryState query={appointments} errorTitle="Chưa tải được lịch hôm nay">
        {({ items, meta }) =>
          items.length === 0 ? (
            <EmptyState icon={CalendarClock} title="Không có lịch hôm nay" description="Các lịch mới sẽ xuất hiện tại đây." className="py-14" />
          ) : (
            <div className="grid gap-3">
              {items.map((appointment) => (
                <AppointmentRow key={appointment.appointmentId} appointment={appointment} canExamine={canExamine} />
              ))}
              {meta.totalRecords > items.length ? (
                <p className="text-center text-xs font-semibold text-po-text-subtle">
                  Đang hiện {items.length} trong {meta.totalRecords} lịch hôm nay.
                </p>
              ) : null}
            </div>
          )
        }
      </QueryState>
    </ClinicPanel>
  )
}

function AppointmentRow({ appointment, canExamine }: { appointment: AppointmentListItemResponse; canExamine: boolean }) {
  const hasExamination = canExamine && ["checkedin", "completed"].includes(appointmentStatusKey(appointment.status))

  return (
    <article className="grid gap-3 rounded-[22px] bg-po-surface-muted/45 p-3 ring-1 ring-po-border/70 transition hover:bg-white hover:shadow-sm hover:shadow-orange-100/70 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-extrabold text-po-text">Pet {formatShortId(appointment.petId)}</p>
          <StatusBadge variant={appointmentStatusVariant(appointment.status)} label={appointmentStatusLabel(appointment.status)} />
          {appointment.isWalkIn ? (
            <span className="rounded-full bg-po-accent-soft px-2.5 py-0.5 text-xs font-semibold text-po-accent">Khách vãng lai</span>
          ) : null}
        </div>
        <p className="mt-2 text-xs font-medium text-po-text-muted">
          {appointmentTypeLabel(appointment.appointmentType)} · {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
        </p>
      </div>
      <Link
        to={hasExamination ? `/dashboard/clinic/appointments/${appointment.appointmentId}/visit` : "/dashboard/clinic/appointments"}
        className="inline-flex h-9 items-center justify-center rounded-full bg-white px-4 text-xs font-bold text-po-text ring-1 ring-po-border/70 transition hover:bg-po-primary hover:text-white"
      >
        {hasExamination ? "Mở phiếu khám" : "Xử lý"}
      </Link>
    </article>
  )
}
