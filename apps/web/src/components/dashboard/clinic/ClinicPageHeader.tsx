import type { ReactNode } from "react"

interface ClinicPageHeaderProps {
  area: string
  title: string
  description: string
  /** What stands on the right: figures or the choice between parts of the page. */
  children?: ReactNode
}

export default function ClinicPageHeader({ area, title, description, children }: ClinicPageHeaderProps) {
  return (
    <section className="overflow-hidden rounded-[26px] bg-white/90 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80">
      <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-po-text-subtle">{area}</p>
          <h2 className="mt-1 text-xl font-extrabold leading-tight text-po-text">{title}</h2>
          <p className="mt-2 max-w-2xl text-xs leading-5 text-po-text-muted">{description}</p>
        </div>
        {children}
      </div>
    </section>
  )
}
