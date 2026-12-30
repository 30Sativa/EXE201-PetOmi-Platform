import { useState } from "react"
import { toast } from "sonner"

import DialogActions from "@/components/dashboard/clinic/DialogActions"
import { TextAreaField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { cn } from "@/lib/utils"
import { createEmergencyAppointmentApi, createGuestEmergencyIntakeApi } from "@/services/clinic-appointments.service"

import { isComplete, newGuest, toRequest } from "./guest"
import GuestFields from "./GuestFields"
import PetPicker from "./PetPicker"
import { nextHalfHour } from "./visitTimes"

const MODES = [
  { value: "known", label: "Pet đã có hồ sơ" },
  { value: "guest", label: "Pet mới / chưa có hồ sơ" },
] as const

export default function EmergencyDialog({ onClose }: { onClose: () => void }) {
  const { clinicId } = useCurrentClinic()
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("known")
  const [petId, setPetId] = useState("")
  const [guest, setGuest] = useState(newGuest)
  const [notes, setNotes] = useState("")
  const isGuest = mode === "guest"

  const mutation = useClinicMutation({
    mutationFn: () => {
      const visit = { ...nextHalfHour(), clinicId, notes: notes.trim() || null }
      return isGuest
        ? createGuestEmergencyIntakeApi({
            ...visit,
            ...toRequest(guest),
            petDateOfBirth: null,
            isPetBirthDateEstimated: true,
            vetClinicId: null,
            serviceId: null,
            appointmentType: "Emergency",
          })
        : createEmergencyAppointmentApi({ ...visit, petId })
    },
    failure: "Không thể tạo lịch cấp cứu.",
    onSuccess: () => {
      toast.success(isGuest ? "Đã tạo và check-in ca cấp cứu cho pet mới." : "Đã tạo và check-in ca cấp cứu.")
      onClose()
    },
  })

  return (
    <Modal
      title="Tạo lịch cấp cứu"
      description="Chọn hồ sơ có sẵn hoặc nhập nhanh pet mới. Ca cấp cứu không bị chặn vì pet chưa có trong hệ thống."
      isBusy={mutation.isPending}
      onClose={onClose}
      className="w-[min(760px,100%)]"
    >
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          mutation.mutate()
        }}
      >
        <div className="grid grid-cols-2 gap-2 rounded-[22px] bg-po-surface-muted/70 p-1.5 ring-1 ring-po-border/70">
          {MODES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
              className={cn(
                "min-h-10 rounded-[18px] px-3 text-sm font-extrabold transition",
                mode === value
                  ? "bg-white text-po-danger shadow-sm ring-1 ring-po-border"
                  : "text-po-text-muted hover:bg-white/70 hover:text-po-text",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {isGuest ? (
          <div className="grid gap-3 md:grid-cols-2">
            <GuestFields guest={guest} onChange={setGuest} />
          </div>
        ) : (
          <PetPicker petId={petId} onChange={setPetId} />
        )}
        <TextAreaField label="Ghi chú cấp cứu" value={notes} onChange={(event) => setNotes(event.target.value)} />

        <DialogActions
          submitLabel="Tạo cấp cứu"
          busyLabel="Đang tạo..."
          isBusy={mutation.isPending}
          isDisabled={isGuest ? !isComplete(guest) : !petId}
          isDanger
          onCancel={onClose}
        />
      </form>
    </Modal>
  )
}
