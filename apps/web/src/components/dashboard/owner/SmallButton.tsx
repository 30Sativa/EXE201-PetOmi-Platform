import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

interface SmallButtonProps {
  icon: LucideIcon
  onClick: () => void
  children: ReactNode
}

/** The main action of a panel, beside its title. */
export default function SmallButton({ icon: Icon, onClick, children }: SmallButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-po-primary px-4 text-xs font-semibold text-white transition hover:bg-po-primary-hover"
    >
      <Icon className="size-3" />
      {children}
    </button>
  )
}
