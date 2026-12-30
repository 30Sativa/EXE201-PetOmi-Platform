import { useState, type FormEvent } from "react"

import ChoiceField from "@/components/dashboard/owner/ChoiceField"
import FormActions from "@/components/dashboard/owner/FormActions"
import BreedField from "@/components/dashboard/owner/pets/BreedField"
import { breedsOf, OTHER_BREED } from "@/components/dashboard/owner/pets/breeds"
import { TextField } from "@/components/ui/fields"
import ImageUploadField from "@/components/ui/ImageUploadField"
import { todayDateInput } from "@/lib/format"
import { NEUTERED_CHOICES, PET_GENDERS, PET_SPECIES } from "@/lib/petDisplay"
import type { PetHealthProfileResponse, PetResponse } from "@/types"

export interface PetFormValues {
  name: string
  species: string
  breed: string
  gender: string
  isNeutered: string
  dateOfBirth: string
  isBirthDateEstimated: boolean
  color: string
  avatarUrl: string
  avatarCloudinaryPublicId: string
}

interface PetFormProps {
  pet?: PetResponse
  healthProfile?: PetHealthProfileResponse | null
  isSaving: boolean
  onSubmit: (values: PetFormValues) => void
  onCancel: () => void
}

export default function PetForm({ pet, healthProfile, isSaving, onSubmit, onCancel }: PetFormProps) {
  const storedBreed = pet?.breed ?? ""
  const listedBreed = breedsOf(pet?.species ?? "Dog").find(({ label, value }) => [label, value].includes(storedBreed))

  const [values, setValues] = useState<PetFormValues>({
    name: pet?.name ?? "",
    species: pet?.species ?? "Dog",
    breed: listedBreed?.value ?? (storedBreed ? OTHER_BREED : ""),
    gender: pet?.gender ?? "",
    isNeutered: healthProfile?.isNeutered ?? "",
    dateOfBirth: pet?.dateOfBirth?.slice(0, 10) ?? "",
    isBirthDateEstimated: pet?.isBirthDateEstimated ?? false,
    color: healthProfile?.color ?? "",
    avatarUrl: pet?.avatarUrl ?? "",
    avatarCloudinaryPublicId: pet?.avatarCloudinaryPublicId ?? "",
  })
  const [otherBreed, setOtherBreed] = useState(listedBreed ? "" : storedBreed)
  const [isUploading, setIsUploading] = useState(false)

  const change = (changes: Partial<PetFormValues>) => setValues((current) => ({ ...current, ...changes }))

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit({
      ...values,
      name: values.name.trim(),
      breed: values.breed === OTHER_BREED ? otherBreed.trim() : values.breed,
      color: values.color.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <TextField
        label="Tên thú cưng"
        required
        value={values.name}
        onChange={(event) => change({ name: event.target.value })}
        placeholder="VD: Mochi, Bim, Luna..."
        disabled={isSaving}
      />
      <ChoiceField
        label="Loài"
        required
        isWide
        choices={PET_SPECIES}
        value={values.species}
        onChange={(species) => change({ species, breed: "" })}
        disabled={isSaving}
      />
      <BreedField
        key={values.species}
        species={values.species}
        value={values.breed}
        onChange={(breed) => change({ breed })}
        disabled={isSaving}
      />
      {values.breed === OTHER_BREED ? (
        <TextField
          label="Tên giống khác"
          value={otherBreed}
          onChange={(event) => setOtherBreed(event.target.value)}
          placeholder="Nhập giống khác..."
          disabled={isSaving}
        />
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Màu lông / Đặc điểm"
          value={values.color}
          onChange={(event) => change({ color: event.target.value })}
          placeholder="VD: Vàng cỏ, đốm trắng..."
          disabled={isSaving}
        />
        <ChoiceField
          label="Giới tính"
          isClearable
          choices={PET_GENDERS}
          value={values.gender}
          onChange={(gender) => change({ gender })}
          disabled={isSaving}
        />
      </div>
      <ChoiceField
        label="Triệt sản"
        isClearable
        choices={NEUTERED_CHOICES}
        value={values.isNeutered}
        onChange={(isNeutered) => change({ isNeutered })}
        disabled={isSaving}
      />
      <div className="flex items-end gap-3">
        <TextField
          label="Ngày sinh"
          type="date"
          className="flex-1"
          max={todayDateInput()}
          value={values.dateOfBirth}
          onChange={(event) => change({ dateOfBirth: event.target.value })}
          disabled={isSaving}
        />
        <label className="flex h-10 items-center gap-2 text-sm text-po-text-muted">
          <input
            type="checkbox"
            checked={values.isBirthDateEstimated}
            onChange={(event) => change({ isBirthDateEstimated: event.target.checked })}
            disabled={isSaving}
            className="size-4 cursor-pointer rounded accent-po-primary"
          />
          Ước lượng
        </label>
      </div>
      <ImageUploadField
        label="Ảnh đại diện"
        value={values.avatarUrl}
        onChange={(avatarUrl) => change(avatarUrl ? { avatarUrl } : { avatarUrl, avatarCloudinaryPublicId: "" })}
        onUploadComplete={({ publicId }) => change({ avatarCloudinaryPublicId: publicId })}
        onUploadStateChange={setIsUploading}
        imageType="pet_avatar"
        resourceId={pet?.petId}
        disabled={isSaving}
      />
      <FormActions
        submitLabel={pet ? "Lưu thay đổi" : "Thêm thú cưng"}
        busyLabel={isUploading ? "Đang tải ảnh lên..." : undefined}
        isBusy={isSaving || isUploading}
        isIncomplete={!values.name.trim()}
        onCancel={onCancel}
      />
    </form>
  )
}
