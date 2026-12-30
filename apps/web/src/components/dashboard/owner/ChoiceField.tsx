import { useId } from "react"

import { cn } from "@/lib/utils"

interface ChoiceFieldProps {
  label: string
  required?: boolean
  choices: Array<{ value: string; label: string }>
  value: string
  onChange: (value: string) => void
  /** Choosing the chosen one again takes the choice back. */
  isClearable?: boolean
  /** Two or three wide buttons beside each other instead of small ones. */
  isWide?: boolean
  disabled?: boolean
}

export default function ChoiceField({ label, required, choices, value, onChange, isClearable, isWide, disabled }: ChoiceFieldProps) {
  const labelId = useId()

  return (
    <div role="group" aria-labelledby={labelId} className="grid content-start gap-1.5">
      <span id={labelId} className="text-sm font-semibold text-po-text">
        {label}
        {required ? <span className="text-po-danger"> *</span> : null}
      </span>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => {
          const isChosen = choice.value === value
          return (
            <button
              key={choice.value}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChange(isChosen && isClearable ? "" : choice.value)}
              disabled={disabled}
              className={cn(
                "border font-semibold transition disabled:opacity-60",
                isWide ? "flex-1 rounded-xl py-2.5 text-sm" : "rounded-full px-3 py-1.5 text-xs",
                isChosen
                  ? "border-po-primary bg-po-primary/10 text-po-primary"
                  : "border-po-border bg-white text-po-text-muted hover:border-po-border-strong hover:text-po-text",
              )}
            >
              {choice.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
