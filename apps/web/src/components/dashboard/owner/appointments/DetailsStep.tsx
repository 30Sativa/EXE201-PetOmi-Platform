import { Stethoscope } from "lucide-react"

import { TextAreaField } from "@/components/ui/fields"
import { APPOINTMENT_TYPES } from "@/lib/clinicDisplay"
import { cn } from "@/lib/utils"

interface DetailsStepProps {
  type: string
  notes: string
  onTypeChange: (type: string) => void
  onNotesChange: (notes: string) => void
}

export default function DetailsStep({ type, notes, onTypeChange, onNotesChange }: DetailsStepProps) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-3">
        <p className="text-sm font-semibold text-po-text">Loại khám</p>
        <div className="grid grid-cols-2 gap-2">
          {APPOINTMENT_TYPES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => onTypeChange(value)}
              className={cn(
                "flex items-center gap-2 rounded-2xl border p-3 text-left text-sm font-semibold transition",
                type === value
                  ? "border-po-primary bg-po-primary-soft text-po-primary ring-2 ring-po-primary/20"
                  : "border-po-border bg-white text-po-text hover:border-po-primary/50",
              )}
            >
              <Stethoscope className="size-4 shrink-0" />
              {label}
            </button>
          ))}
        </div>
      </div>
      <TextAreaField
        label="Ghi chú (tùy chọn)"
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
        placeholder="Mô tả triệu chứng, lý do khám, hoặc yêu cầu đặc biệt..."
      />
    </div>
  )
}
