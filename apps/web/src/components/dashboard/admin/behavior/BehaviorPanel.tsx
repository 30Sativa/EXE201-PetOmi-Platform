import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

interface BehaviorPanelProps {
  title: string
  subtitle: string
  icon: LucideIcon
  action?: ReactNode
  children: ReactNode
}

export default function BehaviorPanel({ title, subtitle, icon: Icon, action, children }: BehaviorPanelProps) {
  return (
    <section className="rounded-[28px] bg-white p-5 shadow-sm shadow-orange-200/15 ring-1 ring-po-border/80 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary ring-1 ring-orange-100">
            <Icon className="size-4.5" />
          </span>
          <div>
            <h3 className="text-base font-extrabold text-po-text">{title}</h3>
            <p className="mt-1 text-xs leading-5 text-po-text-muted">{subtitle}</p>
          </div>
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}
