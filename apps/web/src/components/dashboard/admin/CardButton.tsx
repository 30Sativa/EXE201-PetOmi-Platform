import type { ComponentProps } from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const TONES = {
  neutral: "bg-white text-po-text ring-1 ring-po-border/80 hover:shadow-sm",
  primary: "bg-po-primary-soft text-po-primary hover:bg-po-primary hover:text-white",
  success: "bg-po-success-soft text-po-success hover:bg-po-success hover:text-white",
  danger: "bg-po-danger-soft text-po-danger hover:bg-po-danger hover:text-white",
}

interface CardButtonProps extends ComponentProps<"button"> {
  icon: LucideIcon
  tone: keyof typeof TONES
}

/** An action on a card or in a row of the admin pages. */
export default function CardButton({ icon: Icon, tone, className, children, ...button }: CardButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl px-3 text-xs font-semibold transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50",
        TONES[tone],
        className,
      )}
      {...button}
    >
      <Icon className="size-3.5" />
      {children}
    </button>
  )
}
