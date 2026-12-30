import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface ClinicPanelProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}

/** A white card with a headline, the building block of the clinic pages. */
export default function ClinicPanel({ title, description, action, className, children }: ClinicPanelProps) {
  return (
    <section className={cn("flex min-h-0 min-w-0 flex-col overflow-hidden rounded-[26px] bg-white/90 ring-1 ring-po-border/80", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-po-border/80 px-4 py-3">
        <div className="min-w-0">
          <h3 className="text-base font-extrabold text-po-text">{title}</h3>
          {description ? <p className="mt-1 text-xs text-po-text-muted">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="min-h-0 overflow-y-auto p-4">{children}</div>
    </section>
  )
}
