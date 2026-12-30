import { Plus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import DialogActions from "@/components/dashboard/clinic/DialogActions"
import { SelectField, TextAreaField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useClinicPublicProfile, useClinicStaff, useCurrentClinic } from "@/hooks/useClinicQueries"
import { APPOINTMENT_TYPES, staffRoleLabel } from "@/lib/clinicDisplay"
import { createGuestWalkInIntakeApi } from "@/services/clinic-appointments.service"

import { isComplete, newGuest, toRequest } from "./guest"
import GuestFields from "./GuestFields"
import { nextHalfHour } from "./visitTimes"

export default function WalkInDialog({ onClose }: { onClose: () => void }) {
  const { clinicId } = useCurrentClinic()
  const staff = useClinicStaff()
  const publicProfile = useClinicPublicProfile()
  const [guest, setGuest] = useState(newGuest)
  const [visit, setVisit] = useState(() => ({
    ...nextHalfHour(),
    petDateOfBirth: "",
    isPetBirthDateEstimated: true,
    vetClinicId: "",
    serviceId: "",
    appointmentType: "Checkup",
    notes: "",
  }))
  const endsTooEarly = visit.endTime <= visit.startTime

  const mutation = useClinicMutation({
    mutationFn: () =>
      createGuestWalkInIntakeApi({
        ...visit,
        ...toRequest(guest),
        clinicId,
        petDateOfBirth: visit.petDateOfBirth || null,
        vetClinicId: visit.vetClinicId || null,
        serviceId: visit.serviceId || null,
        notes: visit.notes.trim() || null,
      }),
    failure: "Không thể tiếp nhận khách vãng lai.",
    onSuccess: () => {
      toast.success("Đã tiếp nhận khách vãng lai.")
      onClose()
    },
  })

  const update = (changes: Partial<typeof visit>) => setVisit((current) => ({ ...current, ...changes }))

  return (
    <Modal
      title="Tiếp nhận khách vãng lai"
      description="Tạo chủ nuôi tạm, pet tạm và lịch walk-in trong một bước."
      isBusy={mutation.isPending}
      onClose={onClose}
      className="w-[min(780px,100%)]"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          mutation.mutate()
        }}
      >
        <div className="grid gap-5 md:grid-cols-2">
          <GuestFields guest={guest} onChange={setGuest} />
          <TextField
            label="Ngày sinh pet"
            type="date"
            value={visit.petDateOfBirth}
            onChange={(event) => update({ petDateOfBirth: event.target.value })}
          />
          <SelectField
            label="Bác sĩ"
            value={visit.vetClinicId}
            onValueChange={(vetClinicId) => update({ vetClinicId })}
            placeholder="Chọn sau"
            hint={staff.isError ? "Chưa tải được danh sách bác sĩ." : undefined}
            options={(staff.data ?? []).map((member) => ({
              value: member.vetClinicId,
              label: `${member.fullName} · ${staffRoleLabel(member.roleName)}`,
            }))}
          />
          <SelectField
            label="Dịch vụ"
            value={visit.serviceId}
            onValueChange={(serviceId) => update({ serviceId })}
            placeholder="Chưa chọn dịch vụ"
            hint={publicProfile.isError ? "Chưa tải được danh sách dịch vụ." : undefined}
            options={(publicProfile.data?.services ?? []).map((service) => ({ value: service.serviceId, label: service.serviceName }))}
          />
          <TextField
            label="Ngày hẹn"
            type="date"
            required
            value={visit.appointmentDate}
            onChange={(event) => update({ appointmentDate: event.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="Bắt đầu"
              type="time"
              required
              value={visit.startTime}
              onChange={(event) => update({ startTime: event.target.value })}
            />
            <TextField
              label="Kết thúc"
              type="time"
              step="any"
              required
              error={endsTooEarly ? "Phải sau giờ bắt đầu." : undefined}
              value={visit.endTime}
              onChange={(event) => update({ endTime: event.target.value })}
            />
          </div>
          <SelectField
            label="Loại khám"
            value={visit.appointmentType}
            onValueChange={(appointmentType) => update({ appointmentType })}
            options={APPOINTMENT_TYPES}
          />
          <label className="flex items-center gap-2 self-end rounded-2xl border border-po-border bg-po-surface-muted px-4 py-3 text-sm font-semibold text-po-text">
            <input
              type="checkbox"
              checked={visit.isPetBirthDateEstimated}
              onChange={(event) => update({ isPetBirthDateEstimated: event.target.checked })}
            />
            Ngày sinh ước tính
          </label>
          <TextAreaField
            label="Ghi chú"
            className="md:col-span-2"
            value={visit.notes}
            onChange={(event) => update({ notes: event.target.value })}
          />
        </div>
        <DialogActions
          submitLabel="Tạo walk-in"
          busyLabel="Đang tiếp nhận..."
          icon={Plus}
          isBusy={mutation.isPending}
          isDisabled={!isComplete(guest) || endsTooEarly}
          onCancel={onClose}
        />
      </form>
    </Modal>
  )
}
