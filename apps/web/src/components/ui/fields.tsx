import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

const fieldClass =
  "w-full min-w-0 rounded-2xl border border-po-border bg-white px-3 text-sm font-medium text-po-text outline-none transition placeholder:text-po-text-subtle focus:border-po-primary focus:ring-2 focus:ring-po-primary/20 disabled:opacity-60"

interface FieldProps {
  label: ReactNode
  required?: boolean
  error?: string
  hint?: string
  className?: string
}

function Field({ label, required, error, hint, className, children }: FieldProps & { children: ReactNode }) {
  return (
    <label className={cn("grid min-w-0 content-start gap-1.5 text-sm font-semibold text-po-text", className)}>
      <span>
        {label}
        {required ? <span className="text-po-danger"> *</span> : null}
      </span>
      {children}
      {error ? <span role="alert" className="text-xs font-semibold text-po-danger">{error}</span> : null}
      {hint && !error ? <span className="text-xs font-medium text-po-text-muted">{hint}</span> : null}
    </label>
  )
}

export function TextField({ label, required, error, hint, className, ...input }: FieldProps & ComponentProps<"input">) {
  return (
    <Field {...{ label, required, error, hint, className }}>
      <input required={required} aria-invalid={Boolean(error)} className={cn(fieldClass, "h-10")} {...input} />
    </Field>
  )
}

export function TextAreaField({ label, required, error, hint, className, rows = 3, ...input }: FieldProps & ComponentProps<"textarea">) {
  return (
    <Field {...{ label, required, error, hint, className }}>
      <textarea required={required} aria-invalid={Boolean(error)} rows={rows} className={cn(fieldClass, "resize-none py-2.5")} {...input} />
    </Field>
  )
}

interface SelectFieldProps extends FieldProps, Omit<ComponentProps<"select">, "onChange" | "className"> {
  value: string
  onValueChange: (value: string) => void
  options: Array<{ value: string; label: string }>
  placeholder?: string
}

export function SelectField({ label, required, error, hint, className, options, placeholder, onValueChange, ...select }: SelectFieldProps) {
  return (
    <Field {...{ label, required, error, hint, className }}>
      <select
        required={required}
        aria-invalid={Boolean(error)}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(fieldClass, "h-10")}
        {...select}
      >
        {placeholder === undefined ? null : <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </Field>
  )
}
