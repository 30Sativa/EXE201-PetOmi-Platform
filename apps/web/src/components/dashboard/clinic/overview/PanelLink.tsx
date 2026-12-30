import type { ReactNode } from "react"
import { Link } from "react-router-dom"

export default function PanelLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex h-9 shrink-0 items-center rounded-full bg-white px-3 text-xs font-bold text-po-text ring-1 ring-po-border/80 transition hover:bg-po-surface-muted"
    >
      {children}
    </Link>
  )
}
