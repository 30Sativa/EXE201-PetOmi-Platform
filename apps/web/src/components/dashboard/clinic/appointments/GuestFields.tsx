import { SelectField, TextField } from "@/components/ui/fields"
import { PET_GENDERS, PET_SPECIES } from "@/lib/petDisplay"

import type { Guest } from "./guest"

interface GuestFieldsProps {
  guest: Guest
  onChange: (guest: Guest) => void
}

/** Owner and pet of somebody without an account. */
export default function GuestFields({ guest, onChange }: GuestFieldsProps) {
  const field = (name: keyof Guest) => ({
    value: guest[name],
    onChange: (event: { target: { value: string } }) => onChange({ ...guest, [name]: event.target.value }),
  })
  const choice = (name: keyof Guest) => ({
    value: guest[name],
    onValueChange: (value: string) => onChange({ ...guest, [name]: value }),
  })

  return (
    <>
      <TextField label="Tên chủ pet" required {...field("ownerFullName")} />
      <TextField label="Số điện thoại" type="tel" required {...field("ownerPhone")} />
      <TextField label="Địa chỉ chủ nuôi" {...field("ownerAddress")} />
      <TextField label="Tên pet" required {...field("petName")} />
      <SelectField label="Loài" options={PET_SPECIES} {...choice("petSpecies")} />
      <TextField label="Giống" {...field("petBreed")} />
      <SelectField label="Giới tính" options={PET_GENDERS} {...choice("petGender")} />
    </>
  )
}
