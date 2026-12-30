import { CalendarCheck, Check, CheckCircle2, Clock, LogIn, Stethoscope, X, XCircle, type LucideIcon } from "lucide-react"
import { useNavigate } from "react-router-dom"

import StatusBadge from "@/components/ui/StatusBadge"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { appointmentStatusKey, appointmentStatusLabel, appointmentStatusVariant, appointmentTypeLabel } from "@/lib/clinicDisplay"
import { CLINIC_PERMISSIONS, hasClinicPermission } from "@/lib/clinicPermissions"
import { formatDate, formatShortId, formatTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AppointmentListItemResponse } from "@/types"

import type { AppointmentAction } from "./AppointmentActionDialog"

interface AppointmentCardProps {
  appointment: AppointmentListItemResponse
  onAction: (action: AppointmentAction) => void
}

export default function AppointmentCard({ appointment, onAction }: AppointmentCardProps) {
  const navigate = useNavigate()
  const canExamine = hasClinicPermission(useCurrentClinic(), CLINIC_PERMISSIONS.WRITE_MEDICAL_RECORD)
  const status = appointmentStatusKey(appointment.status)
  const isCheckedIn = status === "checkedin"

  return (
    <article className="rounded-[22px] bg-po-surface-muted/45 p-3 ring-1 ring-po-border/70 transition hover:bg-white hover:shadow-sm hover:shadow-orange-100/70">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="flex items-start gap-3">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/70">
            <CalendarCheck className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-sm font-extrabold text-po-text">Pet {formatShortId(appointment.petId)}</p>
              <StatusBadge variant={appointmentStatusVariant(appointment.status)} label={appointmentStatusLabel(appointment.status)} />
              {appointment.isWalkIn ? <span className="rounded-full bg-po-accent-soft px-2.5 py-0.5 text-xs font-medium text-po-accent">Walk-in</span> : null}
            </div>
            <p className="mt-1 text-xs font-medium text-po-text-muted">{appointmentTypeLabel(appointment.appointmentType)}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-po-text-muted">
              <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1 ring-1 ring-po-border/70">
                <CalendarCheck className="size-3" />
                {formatDate(appointment.appointmentDate)}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-white px-3 py-1 ring-1 ring-po-border/70">
                <Clock className="size-3" />
                {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
          {status === "pending" ? (
            <>
              <ActionButton icon={Check} label="Xác nhận" tone="success" onClick={() => onAction("confirm")} />
              <ActionButton icon={XCircle} label="Từ chối" tone="dangerSoft" onClick={() => onAction("reject")} />
            </>
          ) : null}
          {status === "confirmed" ? (
            <>
              <ActionButton icon={LogIn} label="Check-in" tone="primary" onClick={() => onAction("check-in")} />
              <ActionButton icon={X} label="Không đến" tone="muted" onClick={() => onAction("no-show")} />
              <ActionButton icon={XCircle} label="Hủy" tone="dangerSoft" onClick={() => onAction("cancel")} />
            </>
          ) : null}
          {canExamine && (isCheckedIn || status === "completed") ? (
            <ActionButton
              icon={Stethoscope}
              label="Phiếu khám"
              tone="primarySoft"
              onClick={() => navigate(`/dashboard/clinic/appointments/${appointment.appointmentId}/visit`)}
            />
          ) : null}
          {isCheckedIn ? (
            <ActionButton icon={CheckCircle2} label="Hoàn thành" tone="success" onClick={() => onAction("complete")} />
          ) : null}
        </div>
      </div>
    </article>
  )
}

const TONES = {
  primary: "bg-po-primary text-white hover:bg-po-primary-hover",
  primarySoft: "bg-po-primary-soft text-po-primary hover:bg-po-primary hover:text-white",
  success: "bg-po-success text-white hover:bg-po-success/90",
  dangerSoft: "border border-po-border text-po-danger hover:border-po-danger hover:bg-po-danger-soft",
  muted: "border border-po-border text-po-text-muted hover:bg-po-surface-muted hover:text-po-text",
}

function ActionButton({ icon: Icon, label, tone, onClick }: {
  icon: LucideIcon
  label: string
  tone: keyof typeof TONES
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition", TONES[tone])}
    >
      <Icon className="size-3" />
      {label}
    </button>
  )
}
