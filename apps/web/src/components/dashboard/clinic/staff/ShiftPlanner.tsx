import { CalendarPlus, Clock, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import ConfirmDialog from "@/components/ui/ConfirmDialog"
import EmptyState from "@/components/ui/EmptyState"
import { SelectField, TextField } from "@/components/ui/fields"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { staffRoleLabel } from "@/lib/clinicDisplay"
import { formatTime } from "@/lib/format"
import { deleteDoctorScheduleApi, setDoctorScheduleApi } from "@/services/clinic.service"
import type { ClinicDoctorListItemResponse, DoctorScheduleResponse } from "@/types"

// The API counts the days from Sunday, the week starts on Monday here.
const WEEKDAYS = [
  { value: "1", label: "Thứ 2" },
  { value: "2", label: "Thứ 3" },
  { value: "3", label: "Thứ 4" },
  { value: "4", label: "Thứ 5" },
  { value: "5", label: "Thứ 6" },
  { value: "6", label: "Thứ 7" },
  { value: "0", label: "Chủ nhật" },
]

interface ShiftPlannerProps {
  staff: ClinicDoctorListItemResponse[]
  shifts: DoctorScheduleResponse[]
  selected: ClinicDoctorListItemResponse | undefined
  onSelect: (vetClinicId: string) => void
}

/** The shifts of one member of the staff. */
export default function ShiftPlanner({ staff, shifts, selected, onSelect }: ShiftPlannerProps) {
  const { clinicId } = useCurrentClinic()
  const [shift, setShift] = useState({ dayOfWeek: "1", startTime: "08:00", endTime: "17:00" })
  const [toDelete, setToDelete] = useState<DoctorScheduleResponse | null>(null)
  const isBackwards = shift.endTime <= shift.startTime

  const add = useClinicMutation({
    mutationFn: (vetClinicId: string) =>
      setDoctorScheduleApi(clinicId, vetClinicId, { ...shift, dayOfWeek: Number(shift.dayOfWeek) }),
    failure: "Không thể thêm ca trực.",
    onSuccess: () => toast.success("Đã thêm ca trực."),
  })
  const deletion = useClinicMutation({
    mutationFn: ({ vetClinicId, scheduleId }: DoctorScheduleResponse) => deleteDoctorScheduleApi(clinicId, vetClinicId, scheduleId),
    failure: "Không thể xóa ca trực.",
    onSuccess: () => toast.success("Đã xóa ca trực."),
  })

  return (
    <div className="grid content-start gap-4">
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          if (selected && !isBackwards) add.mutate(selected.vetClinicId)
        }}
      >
        <SelectField
          label="Bác sĩ"
          value={selected?.vetClinicId ?? ""}
          onValueChange={onSelect}
          placeholder="Chọn bác sĩ"
          options={staff.map((member) => ({ value: member.vetClinicId, label: `${member.fullName} · ${staffRoleLabel(member.roleName)}` }))}
        />
        <SelectField label="Ngày" value={shift.dayOfWeek} onValueChange={(dayOfWeek) => setShift({ ...shift, dayOfWeek })} options={WEEKDAYS} />
        <div className="grid grid-cols-2 gap-2">
          <TextField label="Bắt đầu" type="time" required value={shift.startTime} onChange={(event) => setShift({ ...shift, startTime: event.target.value })} />
          <TextField
            label="Kết thúc"
            type="time"
            required
            value={shift.endTime}
            error={isBackwards ? "Phải sau giờ bắt đầu." : undefined}
            onChange={(event) => setShift({ ...shift, endTime: event.target.value })}
          />
        </div>
        <button
          type="submit"
          disabled={!selected || isBackwards || add.isPending}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:opacity-60 active:translate-y-0"
        >
          <CalendarPlus className="size-4" />
          {add.isPending ? "Đang thêm..." : "Thêm ca trực"}
        </button>
      </form>

      <div className="grid gap-2">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-po-text-subtle">Ca của bác sĩ đang chọn</p>
        {!selected ? (
          <EmptyState icon={Clock} title="Chưa chọn nhân sự" description="Chọn một nhân sự để xem ca trực riêng." className="py-8" />
        ) : shifts.length === 0 ? (
          <EmptyState icon={CalendarPlus} title="Chưa có ca trực" description="Thêm ca đầu tiên cho bác sĩ này." className="py-8" />
        ) : (
          shifts.map((item) => (
            <div key={item.scheduleId} className="flex items-center justify-between gap-3 rounded-2xl bg-po-surface-muted/60 px-3 py-2.5">
              <div>
                <p className="text-sm font-extrabold text-po-text">{item.dayName}</p>
                <p className="mt-0.5 text-xs font-medium text-po-text-muted">{formatTime(item.startTime)} - {formatTime(item.endTime)}</p>
              </div>
              <button
                type="button"
                onClick={() => setToDelete(item)}
                className="inline-flex size-8 items-center justify-center rounded-full bg-white text-po-danger ring-1 ring-po-border/70 transition hover:bg-po-danger hover:text-white"
                aria-label={`Xóa ca ${item.dayName}`}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {toDelete ? (
        <ConfirmDialog
          isOpen
          onClose={() => setToDelete(null)}
          onConfirm={() => deletion.mutate(toDelete, { onSettled: () => setToDelete(null) })}
          title="Xóa ca trực"
          description={`Bạn có chắc muốn xóa ca ${toDelete.dayName} ${formatTime(toDelete.startTime)} - ${formatTime(toDelete.endTime)}?`}
          confirmLabel="Xóa ca trực"
          variant="danger"
          isLoading={deletion.isPending}
        />
      ) : null}
    </div>
  )
}
