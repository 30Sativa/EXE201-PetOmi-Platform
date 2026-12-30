import { CheckCircle2, Plus, Save } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import DashboardSection from "@/components/dashboard/DashboardSection"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import { TextAreaField, TextField } from "@/components/ui/fields"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { completeExaminationApi, createExaminationApi, updateExaminationApi } from "@/services/clinic-visit.service"
import type { ExaminationResponse } from "@/types"

import { readValues, valuesOf, type ExaminationErrors, type ExaminationValues } from "./examinationValues"

interface ExaminationFormProps {
  appointmentId: string
  examination: ExaminationResponse | null
}

export default function ExaminationForm({ appointmentId, examination }: ExaminationFormProps) {
  const { clinicId } = useCurrentClinic()
  const [values, setValues] = useState(() => valuesOf(examination))
  const [errors, setErrors] = useState<ExaminationErrors>({})
  const [isCompleting, setIsCompleting] = useState(false)
  const { request, errors: currentErrors } = readValues(values, examination)

  const save = useClinicMutation({
    mutationFn: () =>
      examination
        ? updateExaminationApi(clinicId, examination.id, request)
        : createExaminationApi(clinicId, { ...request, appointmentId }),
    failure: examination ? "Không thể lưu phiếu khám." : "Không thể tạo phiếu khám.",
    onSuccess: () => toast.success(examination ? "Đã lưu phiếu khám." : "Đã tạo phiếu khám."),
  })

  const complete = useClinicMutation({
    // A completed examination can no longer be changed, so what is on the screen has to be saved first.
    mutationFn: async (examinationId: string) => {
      await updateExaminationApi(clinicId, examinationId, request)
      await completeExaminationApi(clinicId, examinationId)
    },
    failure: "Không thể hoàn tất phiếu khám.",
    onSuccess: () => toast.success("Đã hoàn tất phiếu khám."),
  })

  const ifValid = (next: () => void) => {
    setErrors(currentErrors)
    if (Object.keys(currentErrors).length === 0) next()
  }

  const field = (name: keyof ExaminationValues) => ({
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [name]: event.target.value }),
  })

  const isCompleted = examination?.status === "Completed"
  const isBusy = save.isPending || complete.isPending

  return (
    <DashboardSection
      title="SOAP"
      subtitle="Ghi nhận triệu chứng, chỉ số, chẩn đoán và kế hoạch điều trị."
      action={
        isCompleted ? null : (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => ifValid(save.mutate)}
              disabled={isBusy}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-4 text-sm font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
            >
              {examination ? <Save className="size-4" /> : <Plus className="size-4" />}
              {examination ? "Lưu" : "Tạo phiếu khám"}
            </button>
            {examination ? (
              <button
                type="button"
                onClick={() => ifValid(() => setIsCompleting(true))}
                disabled={!values.diagnosis.trim() || isBusy}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-po-success px-4 text-sm font-semibold text-white transition hover:bg-po-success/90 disabled:opacity-60"
              >
                <CheckCircle2 className="size-4" />
                Hoàn tất
              </button>
            ) : null}
          </div>
        )
      }
    >
      <fieldset disabled={isCompleted} className="grid min-w-0 gap-4">
        <TextAreaField label="Triệu chứng chính" required {...field("chiefComplaint")} />
        <div className="grid gap-4 md:grid-cols-4">
          <TextField label="Cân nặng (kg)" inputMode="decimal" {...field("weightKg")} />
          <TextField label="Nhiệt độ (°C)" inputMode="decimal" {...field("temperatureC")} />
          <TextField label="Nhịp tim" inputMode="numeric" {...field("heartRate")} />
          <TextField label="Nhịp thở" inputMode="numeric" {...field("respiratoryRate")} />
        </div>
        <TextAreaField label="Ghi chú khám" {...field("examinationNotes")} />
        <TextAreaField label="Chẩn đoán" required {...field("diagnosis")} />
        <TextAreaField label="Kế hoạch điều trị" {...field("treatmentPlan")} />
      </fieldset>

      {isCompleting && examination ? (
        <ConfirmDialog
          isOpen
          onClose={() => setIsCompleting(false)}
          onConfirm={() => complete.mutate(examination.id, { onSettled: () => setIsCompleting(false) })}
          title="Hoàn tất phiếu khám"
          description="Nội dung trên màn hình được lưu, sau đó phiếu và lịch hẹn được đóng. Phiếu đã hoàn tất không sửa được nữa."
          confirmLabel="Hoàn tất phiếu"
          variant="warning"
          isLoading={complete.isPending}
        />
      ) : null}
    </DashboardSection>
  )
}
