import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

interface IntakeCardProps {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
  children?: ReactNode
}

/** One way to find a pet. */
export default function IntakeCard({ icon: Icon, title, description, action, children }: IntakeCardProps) {
  return (
    <section className="grid gap-4 rounded-[24px] border border-po-border bg-white p-5 shadow-sm shadow-orange-200/15">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 basis-64 items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
            <Icon className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-po-text">{title}</h2>
            <p className="mt-1 max-w-2xl text-sm text-po-text-muted">{description}</p>
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
