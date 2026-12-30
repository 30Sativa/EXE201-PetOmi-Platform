import { BarChart3, Bot, UsersRound } from "lucide-react"

import { cn } from "@/lib/utils"

export type BehaviorView = "overview" | "chat" | "users"

const VIEWS = [
  { value: "overview", label: "Tổng quan", detail: "Lượt truy cập, funnel, tính năng", icon: BarChart3 },
  { value: "chat", label: "Chat AI", detail: "Chủ đề, câu hỏi, người hỏi nhiều", icon: Bot },
  { value: "users", label: "Người dùng", detail: "Phân khúc và bảng chi tiết", icon: UsersRound },
] as const

interface BehaviorViewTabsProps {
  value: BehaviorView
  onChange: (view: BehaviorView) => void
}

export default function BehaviorViewTabs({ value, onChange }: BehaviorViewTabsProps) {
  return (
    <section className="rounded-[22px] bg-white p-1.5 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80">
      <div className="grid gap-2 md:grid-cols-3">
        {VIEWS.map(({ icon: Icon, ...view }) => {
          const isChosen = value === view.value
          return (
            <button
              key={view.value}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChange(view.value)}
              className={cn(
                "flex min-h-[62px] items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left transition",
                isChosen
                  ? "bg-[#173b33] text-white shadow-sm shadow-emerald-950/10"
                  : "bg-white text-po-text hover:bg-orange-50/70",
              )}
            >
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-xl",
                  isChosen ? "bg-white/12 text-[#ffad78]" : "bg-orange-50 text-po-primary ring-1 ring-orange-100",
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-extrabold">{view.label}</span>
                <span className={cn("mt-0.5 block text-xs leading-5", isChosen ? "text-emerald-50/65" : "text-po-text-muted")}>
                  {view.detail}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
