import type { ReactNode } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface ChoiceCardProps {
  title: string
  subtitle?: string | null
  imageUrl?: string | null
  /** Shown when there is no picture. */
  icon: ReactNode
  isChosen: boolean
  onChoose: () => void
}

/** One clinic, pet or doctor to choose from. */
export default function ChoiceCard({ title, subtitle, imageUrl, icon, isChosen, onChoose }: ChoiceCardProps) {
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      onClick={onChoose}
      className={cn(
        "flex items-center gap-3 rounded-2xl border p-4 text-left transition",
        isChosen
          ? "border-po-primary bg-po-primary-soft ring-2 ring-po-primary/20"
          : "border-po-border bg-white hover:border-po-primary/50 hover:bg-po-surface-muted/50",
      )}
    >
      {imageUrl ? (
        <img src={imageUrl} alt="" className="size-10 shrink-0 rounded-2xl object-cover" />
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-po-surface-muted text-po-text-muted">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-po-text">{title}</span>
        {subtitle ? <span className="mt-0.5 line-clamp-1 text-xs text-po-text-muted">{subtitle}</span> : null}
      </span>
      {isChosen ? (
        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-po-primary text-white">
          <Check className="size-3" />
        </span>
      ) : null}
    </button>
  )
}
