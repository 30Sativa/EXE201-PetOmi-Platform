import { useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"

import ChoiceField from "@/components/dashboard/owner/ChoiceField"
import FormActions from "@/components/dashboard/owner/FormActions"
import { TextAreaField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useRefreshPet } from "@/hooks/usePets"
import { getErrorMessage } from "@/lib/apiError"
import { parseDecimal } from "@/lib/parseInput"
import { NEUTERED_CHOICES } from "@/lib/petDisplay"
import { createPetHealthProfileApi, updatePetHealthProfileApi } from "@/services/pets.service"
import type { PetHealthProfileResponse } from "@/types"

interface HealthProfileModalProps {
  petId: string
  /** Null to create the first one. */
  profile: PetHealthProfileResponse | null
  latestWeightKg?: number
  onClose: () => void
}

export default function HealthProfileModal({ petId, profile, latestWeightKg, onClose }: HealthProfileModalProps) {
  const refreshPet = useRefreshPet()
  const [weight, setWeight] = useState(String((profile ? profile.currentWeightKg : latestWeightKg) ?? ""))
  const [color, setColor] = useState(profile?.color ?? "")
  const [isNeutered, setIsNeutered] = useState(profile?.isNeutered ?? "")
  const [allergies, setAllergies] = useState(profile?.allergies ?? "")
  const [chronicConditions, setChronicConditions] = useState(profile?.chronicConditions ?? "")
  const [microchipNumber, setMicrochipNumber] = useState(profile?.microchipNumber ?? "")

  const weightKg = parseDecimal(weight)
  const isWeightUnclear = weight.trim() !== "" && !weightKg

  const save = useMutation({
    mutationFn: () => {
      // On an update the API keeps what is missing and empties what is "".
      const request = {
        currentWeightKg: weightKg ?? undefined,
        color: color.trim(),
        isNeutered: isNeutered || undefined,
        allergies: allergies.trim(),
        chronicConditions: chronicConditions.trim(),
        microchipNumber: microchipNumber.trim(),
      }
      return profile ? updatePetHealthProfileApi(petId, request) : createPetHealthProfileApi(petId, request)
    },
    onSuccess: () => {
      toast.success(profile ? "Cập nhật hồ sơ sức khỏe thành công!" : "Tạo hồ sơ sức khỏe thành công!")
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => refreshPet(petId),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!isWeightUnclear) save.mutate()
  }

  return (
    <Modal
      title={profile ? "Cập nhật hồ sơ sức khỏe" : "Tạo hồ sơ sức khỏe"}
      description={profile ? "Cập nhật thông tin sức khỏe cho thú cưng." : "Nhập thông tin sức khỏe để tạo hồ sơ."}
      onClose={onClose}
      isBusy={save.isPending}
      className="w-[min(540px,100%)]"
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Cân nặng (kg)"
            inputMode="decimal"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            error={isWeightUnclear ? "Vui lòng nhập số lớn hơn 0, ví dụ 5,2." : undefined}
            placeholder="VD: 5,2"
            disabled={save.isPending}
          />
          <TextField
            label="Màu lông"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            placeholder="VD: Vàng cỏ"
            disabled={save.isPending}
          />
        </div>
        <ChoiceField
          label="Triệt sản"
          choices={NEUTERED_CHOICES}
          value={isNeutered}
          onChange={setIsNeutered}
          disabled={save.isPending}
        />
        <TextAreaField
          label="Dị ứng"
          rows={2}
          value={allergies}
          onChange={(event) => setAllergies(event.target.value)}
          placeholder="VD: Thức ăn hạt, thuốc xịt..."
          disabled={save.isPending}
        />
        <TextAreaField
          label="Bệnh mãn tính"
          rows={2}
          value={chronicConditions}
          onChange={(event) => setChronicConditions(event.target.value)}
          placeholder="VD: Viêm da, tiểu đường..."
          disabled={save.isPending}
        />
        <TextField
          label="Số microchip"
          value={microchipNumber}
          onChange={(event) => setMicrochipNumber(event.target.value)}
          placeholder="VD: 123456789012345"
          disabled={save.isPending}
        />
        <FormActions submitLabel={profile ? "Lưu thay đổi" : "Tạo hồ sơ"} isBusy={save.isPending} onCancel={onClose} />
      </form>
    </Modal>
  )
}
