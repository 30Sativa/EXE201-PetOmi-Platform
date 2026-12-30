import { useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"

import ChoiceField from "@/components/dashboard/owner/ChoiceField"
import FormActions from "@/components/dashboard/owner/FormActions"
import { TextAreaField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useRefreshPet } from "@/hooks/usePets"
import { getErrorMessage } from "@/lib/apiError"
import { todayDateInput } from "@/lib/format"
import { MEDICAL_RECORD_TYPES } from "@/lib/petDisplay"
import { createPetMedicalRecordApi, updatePetMedicalRecordApi } from "@/services/pets.service"
import type { PetMedicalRecordResponse } from "@/types"

interface MedicalRecordModalProps {
  petId: string
  /** Leave it out to add a record. */
  record?: PetMedicalRecordResponse
  onClose: () => void
}

export default function MedicalRecordModal({ petId, record, onClose }: MedicalRecordModalProps) {
  const refreshPet = useRefreshPet()
  const [values, setValues] = useState(() => ({
    recordType: record?.recordType ?? "Visit",
    title: record?.title ?? "",
    description: record?.description ?? "",
    recordDate: record?.recordDate.slice(0, 10) ?? todayDateInput(),
    vetName: record?.vetName ?? "",
    clinicName: record?.clinicName ?? "",
    medicationName: record?.medicationName ?? "",
    dosage: record?.dosage ?? "",
    startDate: record?.startDate?.slice(0, 10) ?? "",
    endDate: record?.endDate?.slice(0, 10) ?? "",
  }))
  const change = (changes: Partial<typeof values>) => setValues((current) => ({ ...current, ...changes }))

  const isMedication = values.recordType === "Medication"
  const hasMedication = isMedication || Boolean(values.medicationName || record?.medicationName)
  const hasPeriod = isMedication || Boolean(values.startDate || record?.startDate)

  const save = useMutation({
    mutationFn: () => {
      // The API takes "" for an answer: it empties a text of the record, but in a new one it would hide what is missing.
      const textOf = (key: "description" | "vetName" | "clinicName" | "medicationName" | "dosage") =>
        values[key].trim() || (record?.[key] ? "" : undefined)
      const request = {
        recordType: values.recordType,
        title: values.title.trim(),
        description: textOf("description"),
        recordDate: values.recordDate,
        vetName: textOf("vetName"),
        clinicName: textOf("clinicName"),
        medicationName: textOf("medicationName"),
        dosage: textOf("dosage"),
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
      }
      return record
        ? updatePetMedicalRecordApi(petId, record.medicalRecordId, request)
        : createPetMedicalRecordApi(petId, request)
    },
    onSuccess: () => {
      toast.success(record ? "Cập nhật hồ sơ y tế thành công!" : "Thêm hồ sơ y tế thành công!")
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => refreshPet(petId),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (values.title.trim()) save.mutate()
  }

  const text = (key: "title" | "vetName" | "clinicName" | "medicationName" | "dosage" | "recordDate" | "startDate" | "endDate") => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) => change({ [key]: event.target.value }),
    disabled: save.isPending,
  })

  return (
    <Modal
      title={record ? "Cập nhật hồ sơ y tế" : "Thêm hồ sơ y tế"}
      description={record ? "Cập nhật thông tin y tế cho thú cưng." : "Nhập thông tin y tế để lưu vào hồ sơ."}
      onClose={onClose}
      isBusy={save.isPending}
      className="w-[min(580px,100%)]"
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <ChoiceField
          label="Loại hồ sơ"
          required
          choices={MEDICAL_RECORD_TYPES}
          value={values.recordType}
          onChange={(recordType) => change({ recordType })}
          disabled={save.isPending}
        />
        <TextField label="Tiêu đề" required placeholder="VD: Tiêm phòng dại, Khám định kỳ..." {...text("title")} />
        <TextField label="Ngày ghi nhận" type="date" required max={todayDateInput()} {...text("recordDate")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Bác sĩ" placeholder="VD: BS. Minh" {...text("vetName")} />
          <TextField label="Phòng khám" placeholder="VD: Phòng khám Thú Y PetOmi" {...text("clinicName")} />
        </div>
        {hasMedication ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Thuốc" placeholder="VD: Amoxicillin" {...text("medicationName")} />
            <TextField label="Liều dùng" placeholder="VD: 1 viên/ngày" {...text("dosage")} />
          </div>
        ) : null}
        {hasPeriod ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Ngày bắt đầu" type="date" {...text("startDate")} />
            <TextField label="Ngày kết thúc" type="date" min={values.startDate} {...text("endDate")} />
          </div>
        ) : null}
        <TextAreaField
          label="Mô tả"
          value={values.description}
          onChange={(event) => change({ description: event.target.value })}
          placeholder="Mô tả chi tiết về hồ sơ y tế..."
          disabled={save.isPending}
        />
        <FormActions
          submitLabel={record ? "Lưu thay đổi" : "Thêm hồ sơ"}
          isBusy={save.isPending}
          isIncomplete={!values.title.trim()}
          onCancel={onClose}
        />
      </form>
    </Modal>
  )
}
