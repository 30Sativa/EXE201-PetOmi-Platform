import { useState } from "react"
import { Clock } from "lucide-react"
import { toast } from "sonner"

import SlotPicker from "@/components/dashboard/owner/appointments/SlotPicker"
import FormActions from "@/components/dashboard/owner/FormActions"
import Modal from "@/components/ui/Modal"
import { useAppointmentChanges } from "@/hooks/useOwnerAppointments"
import { getErrorMessage, isOutdated } from "@/lib/apiError"
import { formatDate, formatTime } from "@/lib/format"
import type { AppointmentListItemResponse, AvailableSlotResponse } from "@/types"

interface RescheduleModalProps {
  appointment: AppointmentListItemResponse
  petName: string
  onClose: () => void
}

export default function RescheduleModal({ appointment, petName, onClose }: RescheduleModalProps) {
  const { reschedule } = useAppointmentChanges()
  const [date, setDate] = useState("")
  const [slot, setSlot] = useState<AvailableSlotResponse | null>(null)

  const handleSubmit = () => {
    if (!slot) return

    reschedule.mutate(
      {
        appointmentId: appointment.appointmentId,
        newDate: date,
        newStartTime: slot.startTime,
        newEndTime: slot.endTime,
      },
      {
        onSuccess: () => {
          toast.success("Đổi lịch hẹn thành công!")
          onClose()
        },
        onError: (error) => {
          if (isOutdated(error)) setSlot(null)
        },
      },
    )
  }

  return (
    <Modal
      title="Đổi lịch hẹn"
      description={`Chọn ngày và giờ mới cho lịch hẹn của ${petName}.`}
      onClose={onClose}
      isBusy={reschedule.isPending}
      className="w-[min(480px,100%)]"
    >
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          handleSubmit()
        }}
      >
        <div className="rounded-2xl bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-po-text-subtle">Lịch hẹn hiện tại</p>
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
              <Clock className="size-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-po-text">
                {formatDate(appointment.appointmentDate, { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}
              </p>
              <p className="text-xs text-po-text-muted">
                {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
              </p>
            </div>
          </div>
        </div>

        <SlotPicker
          search={{
            clinicId: appointment.clinicId,
            vetClinicId: appointment.vetClinicId ?? undefined,
            serviceId: appointment.serviceId ?? undefined,
          }}
          date={date}
          slot={slot}
          refusal={reschedule.isError ? getErrorMessage(reschedule.error) : undefined}
          onDateChange={(chosen) => {
            setDate(chosen)
            setSlot(null)
          }}
          onSlotChange={setSlot}
        />

        <FormActions
          submitLabel="Xác nhận đổi lịch"
          busyLabel="Đang đổi lịch..."
          isBusy={reschedule.isPending}
          isIncomplete={!slot}
          onCancel={onClose}
        />
      </form>
    </Modal>
  )
}
