import { useState } from "react"

import { SelectField, TextField } from "@/components/ui/fields"

const PRESETS = [
  { value: "Thứ 2 - Chủ nhật, 08:00 - 20:00", label: "Cả tuần · 08:00 - 20:00" },
  { value: "Thứ 2 - Thứ 7, 08:00 - 18:00", label: "Thứ 2 - Thứ 7 · 08:00 - 18:00" },
  { value: "Thứ 2 - Thứ 6, 08:00 - 17:00", label: "Thứ 2 - Thứ 6 · 08:00 - 17:00" },
  { value: "24/7", label: "Mở cửa 24/7" },
]
const CUSTOM = "custom"

interface OpeningHoursFieldProps {
  value: string
  onChange: (value: string) => void
}

export default function OpeningHoursField({ value, onChange }: OpeningHoursFieldProps) {
  const [isCustom, setIsCustom] = useState(value !== "" && !PRESETS.some((preset) => preset.value === value))

  return (
    <div className="grid gap-2 lg:col-span-2">
      <SelectField
        label="Giờ mở cửa"
        value={isCustom ? CUSTOM : value}
        onValueChange={(choice) => {
          setIsCustom(choice === CUSTOM)
          onChange(choice === CUSTOM ? "" : choice)
        }}
        placeholder="Chọn giờ mở cửa"
        options={[...PRESETS, { value: CUSTOM, label: "Khác" }]}
      />
      {isCustom ? (
        <TextField
          label="Giờ mở cửa khác"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Ví dụ: Thứ 2 - Thứ 7, 07:30 - 19:00"
        />
      ) : null}
    </div>
  )
}
