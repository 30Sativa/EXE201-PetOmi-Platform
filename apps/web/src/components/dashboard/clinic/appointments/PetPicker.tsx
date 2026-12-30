import { AlertTriangle } from "lucide-react"
import { useState } from "react"

import { SelectField, TextField } from "@/components/ui/fields"
import { useKnownPets } from "@/hooks/useClinicQueries"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { getErrorMessage } from "@/lib/apiError"
import { appointmentStatusLabel, petSpeciesLabel } from "@/lib/clinicDisplay"
import { formatDate } from "@/lib/format"
import { petGenderLabel } from "@/lib/petDisplay"
import type { ClinicPetSearchItemResponse } from "@/types"

const ownerOf = (pet: ClinicPetSearchItemResponse) => pet.ownerFullName || pet.ownerPhone || pet.ownerEmail

export default function PetPicker({ petId, onChange }: { petId: string; onChange: (petId: string) => void }) {
  const [search, setSearch] = useState("")
  const petsQuery = useKnownPets(useDebouncedValue(search.trim()))
  const pets = petsQuery.data ?? []
  const chosenPet = pets.find((pet) => pet.petId === petId)

  return (
    <>
      <TextField
        label="Tìm pet hoặc chủ nuôi"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value)
          onChange("")
        }}
      />
      <SelectField
        label="Pet cần cấp cứu"
        value={petId}
        onValueChange={onChange}
        disabled={petsQuery.isFetching}
        error={petsQuery.isError ? getErrorMessage(petsQuery.error, "Chưa tìm được pet. Vui lòng thử lại.") : undefined}
        placeholder={petsQuery.isFetching ? "Đang tìm pet..." : pets.length === 0 ? "Không tìm thấy pet phù hợp" : "Chọn pet"}
        options={pets.map((pet) => ({
          value: pet.petId,
          label: `${pet.petName} - ${[petSpeciesLabel(pet.species), pet.breed].filter(Boolean).join(" ")} - ${ownerOf(pet)}`,
        }))}
      />
      {chosenPet ? (
        <PetSummary pet={chosenPet} />
      ) : (
        <p className="rounded-2xl bg-po-warning/10 px-4 py-3 text-sm font-semibold text-po-text-muted ring-1 ring-po-warning/20">
          Không thấy pet? Chuyển sang "Pet mới / chưa có hồ sơ" để tạo ca cấp cứu ngay.
        </p>
      )}
    </>
  )
}

function PetSummary({ pet }: { pet: ClinicPetSearchItemResponse }) {
  const facts = [petSpeciesLabel(pet.species), pet.breed, pet.gender && petGenderLabel(pet.gender)]

  return (
    <div className="flex items-start gap-3 rounded-2xl bg-po-surface-muted/70 p-3 ring-1 ring-po-border/70">
      {pet.avatarUrl ? (
        <img src={pet.avatarUrl} alt={pet.petName} className="size-11 shrink-0 rounded-2xl object-cover" />
      ) : (
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-po-danger ring-1 ring-po-border/70">
          <AlertTriangle className="size-5" />
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-extrabold text-po-text">{pet.petName}</p>
        <p className="mt-1 text-xs font-medium text-po-text-muted">{facts.filter(Boolean).join(" · ")}</p>
        <p className="mt-1 truncate text-xs text-po-text-subtle">Chủ nuôi: {ownerOf(pet)}</p>
        {pet.lastAppointmentDate ? (
          <p className="mt-1 text-xs text-po-text-subtle">
            Lần gần nhất: {formatDate(pet.lastAppointmentDate)}
            {pet.lastAppointmentStatus ? ` · ${appointmentStatusLabel(pet.lastAppointmentStatus)}` : ""}
          </p>
        ) : null}
      </div>
    </div>
  )
}
