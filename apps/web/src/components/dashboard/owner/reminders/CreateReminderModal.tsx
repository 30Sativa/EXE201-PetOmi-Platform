import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import ChoiceField from "@/components/dashboard/owner/ChoiceField"
import FormActions from "@/components/dashboard/owner/FormActions"
import { SelectField, TextAreaField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { usePets } from "@/hooks/usePets"
import { useReminderChanges } from "@/hooks/useReminders"
import { getErrorMessage } from "@/lib/apiError"
import { endOfDay } from "@/lib/dayInput"
import { toDateInputValue, todayDateInput } from "@/lib/format"
import { REMINDER_TYPES } from "@/lib/petDisplay"

const REPEAT_CHOICES = [
  { value: "daily", label: "Hàng ngày" },
  { value: "weekly", label: "Hàng tuần" },
  { value: "monthly", label: "Hàng tháng" },
]

const tomorrow = () => {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  return toDateInputValue(date)
}

interface CreateReminderModalProps {
  petId?: string
  onClose: () => void
}

export default function CreateReminderModal({ petId = "", onClose }: CreateReminderModalProps) {
  const { data: pets = [] } = usePets()
  const { create } = useReminderChanges()
  const [values, setValues] = useState(() => ({
    reminderType: "Vaccine",
    petId,
    title: "",
    message: "",
    date: tomorrow(),
    time: "09:00",
    repeatRule: "",
    repeatUntil: "",
  }))
  const change = (changes: Partial<typeof values>) => setValues((current) => ({ ...current, ...changes }))

  const remindAt = new Date(`${values.date}T${values.time}:00`)
  const isIncomplete = !values.title.trim() || Number.isNaN(remindAt.getTime())

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isIncomplete) return
    if (remindAt <= new Date()) {
      toast.error("Thời điểm nhắc phải lớn hơn thời gian hiện tại.")
      return
    }

    create.mutate(
      {
        reminderType: values.reminderType,
        petId: values.petId || undefined,
        title: values.title.trim(),
        message: values.message.trim() || undefined,
        remindAt: remindAt.toISOString(),
        sourceType: "Owner",
        repeatRule: values.repeatRule ? JSON.stringify({ type: values.repeatRule }) : undefined,
        repeatUntil: values.repeatRule && values.repeatUntil ? endOfDay(values.repeatUntil) : undefined,
      },
      {
        onSuccess: () => {
          toast.success("Tạo nhắc nhở thành công!")
          onClose()
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    )
  }

  return (
    <Modal
      title="Tạo nhắc nhở"
      description="Đặt lịch nhắc nhở cho thú cưng của bạn."
      onClose={onClose}
      isBusy={create.isPending}
      className="w-[min(560px,100%)]"
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <ChoiceField
          label="Loại nhắc nhở"
          required
          choices={REMINDER_TYPES}
          value={values.reminderType}
          onChange={(reminderType) => change({ reminderType })}
          disabled={create.isPending}
        />
        <SelectField
          label="Thú cưng"
          placeholder="-- Chọn thú cưng (tùy chọn) --"
          options={pets.map((pet) => ({ value: pet.petId, label: pet.name }))}
          value={values.petId}
          onValueChange={(chosenPetId) => change({ petId: chosenPetId })}
          disabled={create.isPending}
        />
        <TextField
          label="Tiêu đề"
          required
          value={values.title}
          onChange={(event) => change({ title: event.target.value })}
          placeholder="VD: Tiêm phòng dại lần 2 cho Bé"
          disabled={create.isPending}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Ngày nhắc"
            type="date"
            required
            min={todayDateInput()}
            value={values.date}
            onChange={(event) => change({ date: event.target.value })}
            disabled={create.isPending}
          />
          <TextField
            label="Giờ nhắc"
            type="time"
            required
            value={values.time}
            onChange={(event) => change({ time: event.target.value })}
            disabled={create.isPending}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Lặp lại"
            placeholder="Không lặp"
            options={REPEAT_CHOICES}
            value={values.repeatRule}
            onValueChange={(repeatRule) => change({ repeatRule })}
            disabled={create.isPending}
          />
          {values.repeatRule ? (
            <TextField
              label="Kết thúc lặp"
              type="date"
              min={values.date}
              value={values.repeatUntil}
              onChange={(event) => change({ repeatUntil: event.target.value })}
              disabled={create.isPending}
            />
          ) : null}
        </div>
        <TextAreaField
          label="Nội dung nhắc"
          value={values.message}
          onChange={(event) => change({ message: event.target.value })}
          placeholder="Ghi chú thêm về nhắc nhở này..."
          disabled={create.isPending}
        />
        <FormActions submitLabel="Tạo nhắc nhở" isBusy={create.isPending} isIncomplete={isIncomplete} onCancel={onClose} />
      </form>
    </Modal>
  )
}
