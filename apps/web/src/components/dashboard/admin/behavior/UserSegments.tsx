import { UsersRound } from "lucide-react"

import BehaviorPanel from "@/components/dashboard/admin/behavior/BehaviorPanel"
import { formatNumber, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AdminUserSegmentItem } from "@/types"

interface UserSegmentsProps {
  segments: AdminUserSegmentItem[]
  value: string
  onChange: (segment: string) => void
}

export default function UserSegments({ segments, value, onChange }: UserSegmentsProps) {
  return (
    <BehaviorPanel
      title="Phân khúc người dùng"
      subtitle="Nhìn nhanh quy mô từng nhóm để chọn đúng cách kích hoạt và giữ chân."
      icon={UsersRound}
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {segments.map((segment) => {
          const isChosen = value === segment.key
          return (
            <button
              key={segment.key}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChange(isChosen ? "all" : segment.key)}
              className={cn(
                "rounded-[22px] p-4 text-left ring-1 transition hover:-translate-y-0.5 hover:shadow-md",
                isChosen ? "bg-[#173b33] text-white ring-[#173b33]" : "bg-po-surface-muted/65 text-po-text ring-po-border/70",
              )}
            >
              <span className="flex items-start justify-between gap-3">
                <span className="text-sm font-extrabold">{segment.label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-1 text-[10px] font-extrabold",
                    isChosen ? "bg-white/15" : "bg-white text-po-text-muted",
                  )}
                >
                  {formatPercent(segment.percentage)}
                </span>
              </span>
              <span className="mt-3 block text-2xl font-extrabold">{formatNumber(segment.users)}</span>
              <span className={cn("mt-2 block text-xs leading-5", isChosen ? "text-emerald-50/70" : "text-po-text-muted")}>
                {segment.description}
              </span>
            </button>
          )
        })}
      </div>
    </BehaviorPanel>
  )
}
