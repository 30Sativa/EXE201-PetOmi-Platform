import { useId, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface AuthFieldProps extends ComponentProps<"input"> {
  label: ReactNode
  error?: string
  hint?: string
  /** Stands beside the label, for example a link. */
  labelAction?: ReactNode
  /** Stands inside the field, on the right. */
  button?: ReactNode
}

/** A text field of the pages before the dashboard. It takes what `register` of react-hook-form returns. */
export default function AuthField({ label, error, hint, labelAction, button, className, ...input }: AuthFieldProps) {
  const id = useId()

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-po-text">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          className={cn(
            "h-12 w-full rounded-2xl border border-po-border bg-po-surface-muted/55 px-4 text-[15px] text-po-text transition placeholder:text-po-text-subtle focus:border-po-primary focus:bg-white focus:shadow-[var(--po-focus-ring)]",
            button && "pr-12",
            className,
          )}
          {...input}
        />
        {button}
      </div>
      {hint ? <p className="text-sm leading-6 text-po-text-subtle">{hint}</p> : null}
      {error ? <p role="alert" className="text-sm font-semibold text-po-danger">{error}</p> : null}
    </div>
  )
}
