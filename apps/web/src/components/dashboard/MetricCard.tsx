import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const TONES = {
  info: "bg-po-primary-soft text-po-primary",
  success: "bg-po-success-soft text-po-success",
  warning: "bg-po-warning-soft text-po-warning",
  danger: "bg-po-danger-soft text-po-danger",
}

interface MetricCardProps {
  label: string
  value: string
  /** The exact number behind a shortened one, shown on hover. */
  fullValue?: string
  hint?: string
  icon: LucideIcon
  tone: keyof typeof TONES
  className?: string
}

export default function MetricCard({ label, value, fullValue, hint, icon: Icon, tone, className }: MetricCardProps) {
  return (
    <div
      className={cn(
        "grid min-h-[76px] grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-[22px] bg-po-surface-muted/60 p-3 ring-1 ring-po-border/70",
        className,
      )}
    >
      <span className={cn("grid size-9 place-items-center rounded-2xl", TONES[tone])}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-bold text-po-text-muted">{label}</p>
        <p className="mt-1 truncate text-lg font-extrabold leading-none text-po-text" title={fullValue ?? value}>{value}</p>
        {hint ? <p className="mt-1.5 truncate text-xs font-semibold text-po-text-subtle">{hint}</p> : null}
      </div>
    </div>
  )
}
