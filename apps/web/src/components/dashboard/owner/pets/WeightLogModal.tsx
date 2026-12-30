import { useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"

import ChoiceField from "@/components/dashboard/owner/ChoiceField"
import FormActions from "@/components/dashboard/owner/FormActions"
import { TextAreaField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useRefreshPet } from "@/hooks/usePets"
import { getErrorMessage } from "@/lib/apiError"
import { toDateTimeInputValue } from "@/lib/format"
import { parseDecimal } from "@/lib/parseInput"
import { createPetWeightLogApi } from "@/services/pets.service"
import type { CreatePetWeightLogRequest } from "@/types"

const SOURCES = ["Nhà", "Phòng khám", "Pet Shop"].map((source) => ({ value: source, label: source }))

interface WeightLogModalProps {
  petId: string
  latestWeightKg?: number
  onClose: () => void
}

export default function WeightLogModal({ petId, latestWeightKg, onClose }: WeightLogModalProps) {
  const refreshPet = useRefreshPet()
  const [weight, setWeight] = useState(String(latestWeightKg ?? ""))
  const [measuredAt, setMeasuredAt] = useState(() => toDateTimeInputValue(new Date()))
  const [source, setSource] = useState("")
  const [note, setNote] = useState("")

  const weightKg = parseDecimal(weight)
  const isWeightUnclear = weight.trim() !== "" && !weightKg

  const save = useMutation({
    mutationFn: (request: CreatePetWeightLogRequest) => createPetWeightLogApi(petId, request),
    onSuccess: () => {
      refreshPet(petId)
      toast.success("Ghi nhận cân nặng thành công!")
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!weightKg || !measuredAt) return

    save.mutate({
      weightKg,
      measuredAt: new Date(measuredAt).toISOString(),
      source: source || undefined,
      note: note.trim() || undefined,
    })
  }

  return (
    <Modal
      title="Ghi nhận cân nặng"
      description="Nhập cân nặng hiện tại của thú cưng để theo dõi."
      onClose={onClose}
      isBusy={save.isPending}
      className="w-[min(480px,100%)]"
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <TextField
          label="Cân nặng (kg)"
          required
          inputMode="decimal"
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          error={isWeightUnclear ? "Vui lòng nhập số lớn hơn 0, ví dụ 5,2." : undefined}
          placeholder="VD: 5,2"
          disabled={save.isPending}
        />
        <TextField
          label="Ngày giờ đo"
          type="datetime-local"
          required
          max={toDateTimeInputValue(new Date())}
          value={measuredAt}
          onChange={(event) => setMeasuredAt(event.target.value)}
          disabled={save.isPending}
        />
        <ChoiceField
          label="Nguồn"
          isClearable
          choices={SOURCES}
          value={source}
          onChange={setSource}
          disabled={save.isPending}
        />
        <TextAreaField
          label="Ghi chú"
          rows={2}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="VD: Sau bữa ăn, buổi sáng..."
          disabled={save.isPending}
        />
        <FormActions submitLabel="Ghi nhận" isBusy={save.isPending} isIncomplete={!weightKg || !measuredAt} onCancel={onClose} />
      </form>
    </Modal>
  )
}
