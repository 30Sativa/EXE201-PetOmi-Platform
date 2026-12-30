import { formatNumber } from "@/lib/format"
import type { AiIntentStatItem } from "@/types"

interface IntentBarProps {
  item: AiIntentStatItem
  /** The count of the most frequent topic; its bar has the full width. */
  maxCount: number
}

export default function IntentBar({ item, maxCount }: IntentBarProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="truncate text-sm font-semibold capitalize text-po-text">{item.intent}</h3>
        <p className="shrink-0 text-xs font-semibold text-po-primary">{formatNumber(item.count)} lượt hỏi</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-2xl bg-po-primary-soft">
        <div
          className="h-full rounded-2xl bg-po-primary"
          style={{ width: `${Math.max(8, Math.round((item.count / maxCount) * 100))}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-po-text-muted">{formatNumber(item.ragCount)} lượt có dẫn nguồn tài liệu</p>
    </div>
  )
}
