import type { LucideIcon } from "lucide-react"

interface PremiumHeadingProps {
  icon: LucideIcon
  title: string
  detail: string
}

export default function PremiumHeading({ icon: Icon, title, detail }: PremiumHeadingProps) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary ring-1 ring-orange-100">
        <Icon className="size-5" />
      </span>
      <div>
        <h3 className="text-lg font-extrabold text-po-text">{title}</h3>
        <p className="mt-1 text-sm font-medium text-po-text-muted">{detail}</p>
      </div>
    </div>
  )
}
