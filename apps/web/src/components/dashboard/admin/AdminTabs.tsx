import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export interface AdminTab<Value extends string> {
  value: Value
  label: string
  icon?: LucideIcon
  count?: number
  /** The colours of the tab and of its counter while another tab is chosen. */
  className?: string
  countClassName?: string
}

interface AdminTabsProps<Value extends string> {
  label: string
  tabs: AdminTab<Value>[]
  value: Value
  onChange: (value: Value) => void
}

export default function AdminTabs<Value extends string>({ label, tabs, value, onChange }: AdminTabsProps<Value>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-white p-1 ring-1 ring-po-border/80"
    >
      {tabs.map(({ icon: Icon, ...tab }) => {
        const isChosen = tab.value === value

        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isChosen}
            onClick={() => onChange(tab.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-4 py-2 text-xs font-semibold transition",
              isChosen
                ? "bg-po-primary text-white"
                : cn("text-po-text-muted hover:bg-po-surface-muted hover:text-po-text", tab.className),
            )}
          >
            {Icon ? <Icon className="size-3 shrink-0" /> : null}
            {tab.label}
            {tab.count ? (
              <span
                className={cn(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-2xl px-1 text-[10px] font-bold",
                  isChosen ? "bg-white/20 text-white" : cn("bg-po-surface-muted text-po-text-muted", tab.countClassName),
                )}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
