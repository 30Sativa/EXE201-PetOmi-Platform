import { Stethoscope } from "lucide-react"

import StatusBadge from "@/components/ui/StatusBadge"
import { ASSIGNABLE_ROLES, staffRoleDescription, staffRoleLabel } from "@/lib/clinicDisplay"
import { formatShortId, formatTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AssignableStaffRole, ClinicDoctorListItemResponse, DoctorScheduleResponse } from "@/types"

const SHOWN_SHIFTS = 4

interface StaffRowProps {
  member: ClinicDoctorListItemResponse
  /** Undefined as long as the schedule is not loaded. */
  shifts: DoctorScheduleResponse[] | undefined
  isSelected: boolean
  isBusy: boolean
  onSelect: () => void
  onChangeRole: (role: AssignableStaffRole) => void
  onDeactivate: () => void
}

export default function StaffRow({ member, shifts, isSelected, isBusy, onSelect, onChangeRole, onDeactivate }: StaffRowProps) {
  const isOwner = member.roleName === "ClinicOwner"

  return (
    <article
      className={cn(
        "grid gap-4 rounded-[22px] p-3 ring-1 transition lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start",
        isSelected
          ? "bg-po-primary-soft/55 ring-po-primary/30"
          : "bg-po-surface-muted/45 ring-po-border/70 hover:bg-white hover:shadow-sm hover:shadow-orange-100/70",
      )}
    >
      <div className="flex min-w-0 gap-3">
        {member.avatarUrl ? (
          <img src={member.avatarUrl} alt={member.fullName} className="size-14 shrink-0 rounded-2xl border border-po-border object-cover" />
        ) : (
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/70">
            <Stethoscope className="size-5" />
          </span>
        )}
        <div className="min-w-0">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h4 className="truncate text-sm font-extrabold text-po-text">{member.fullName}</h4>
            <StatusBadge variant="info" label={staffRoleLabel(member.roleName)} />
          </div>
          <p className="mt-1 text-xs font-medium text-po-text-muted">
            {member.specialization ?? "Chưa có chuyên môn"} · {formatShortId(member.vetClinicId)}
          </p>
          <p className="mt-1 max-w-xl text-xs leading-5 text-po-text-muted">{staffRoleDescription(member.roleName)}</p>
          {shifts ? <Shifts shifts={shifts} /> : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 lg:justify-end">
        <button
          type="button"
          onClick={onSelect}
          className="inline-flex h-9 items-center rounded-full bg-po-primary px-4 text-xs font-bold text-white transition hover:bg-po-primary-hover active:translate-y-px"
        >
          Chọn lịch
        </button>
        <select
          value={member.roleName}
          onChange={(event) => onChangeRole(event.target.value as AssignableStaffRole)}
          disabled={isBusy || isOwner}
          className="h-9 rounded-full border border-po-border bg-white px-3 text-xs font-bold text-po-text outline-none transition focus:border-po-primary focus:ring-2 focus:ring-po-primary/20 disabled:cursor-not-allowed disabled:bg-po-surface-muted disabled:text-po-text-subtle"
          aria-label={`Vai trò của ${member.fullName}`}
        >
          {isOwner ? <option value="ClinicOwner">{staffRoleLabel("ClinicOwner")}</option> : null}
          {ASSIGNABLE_ROLES.map((role) => (
            <option key={role.value} value={role.value}>{role.label}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={onDeactivate}
          disabled={isBusy || isOwner}
          title={isOwner ? "Không thể xóa chủ phòng khám khỏi phòng khám." : undefined}
          className="inline-flex h-9 items-center rounded-full bg-po-danger-soft px-4 text-xs font-bold text-po-danger transition hover:bg-po-danger hover:text-white disabled:opacity-60 active:translate-y-px"
        >
          Xóa khỏi phòng khám
        </button>
      </div>
    </article>
  )
}

function Shifts({ shifts }: { shifts: DoctorScheduleResponse[] }) {
  const pill = "rounded-full bg-white px-3 py-1 text-xs font-bold ring-1 ring-po-border/70"

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {shifts.length === 0 ? <span className={cn(pill, "text-po-text-subtle")}>Chưa có ca</span> : null}
      {shifts.slice(0, SHOWN_SHIFTS).map((shift) => (
        <span key={shift.scheduleId} className={cn(pill, "text-po-text-muted")}>
          {shift.dayName} {formatTime(shift.startTime)}-{formatTime(shift.endTime)}
        </span>
      ))}
      {shifts.length > SHOWN_SHIFTS ? <span className={cn(pill, "text-po-text-subtle")}>+{shifts.length - SHOWN_SHIFTS} ca</span> : null}
    </div>
  )
}
