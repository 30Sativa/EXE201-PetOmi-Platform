import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

export default function CheckoutCard({ icon: Icon, title, description, children }: {
  icon: LucideIcon
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <article className="rounded-[22px] bg-po-surface-muted/45 p-4 ring-1 ring-po-border/70">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/70">
          <Icon className="size-4" />
        </span>
        <div>
          <h4 className="text-sm font-extrabold text-po-text">{title}</h4>
          <p className="text-xs font-medium text-po-text-muted">{description}</p>
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </article>
  )
}
