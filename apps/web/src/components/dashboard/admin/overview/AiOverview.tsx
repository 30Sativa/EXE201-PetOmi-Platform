import { Bot, Database, FileText, MessageCircle, TrendingUp, type LucideIcon } from "lucide-react"

import IntentBar from "@/components/dashboard/admin/IntentBar"
import StatCard from "@/components/dashboard/StatCard"
import EmptyState from "@/components/ui/EmptyState"
import { formatNumber, formatPercent } from "@/lib/format"
import type { AdminAiStats, AiIntentStatItem } from "@/types"

interface AiOverviewProps {
  stats: AdminAiStats
  intents: AiIntentStatItem[]
}

export default function AiOverview({ stats, intents }: AiOverviewProps) {
  const maxCount = Math.max(...intents.map((item) => item.count), 1)

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Câu trả lời AI 7 ngày"
          value={formatNumber(stats.aiResponsesLast7Days)}
          icon={Bot}
          hint={`${formatNumber(stats.totalAiResponses)} câu trả lời từ trước đến nay`}
        />
        <StatCard
          label="Tỷ lệ dùng RAG"
          value={formatPercent(stats.ragUsageRate)}
          icon={Database}
          hint={`${formatNumber(stats.ragResponsesLast7Days)} câu dùng RAG / 7 ngày`}
        />
        <StatCard
          label="Nguồn trích dẫn"
          value={formatNumber(stats.sourceBackedResponsesLast7Days)}
          icon={FileText}
          hint="Câu trả lời có tài liệu trong tuần"
        />
        <StatCard
          label="AI lỗi 7 ngày"
          value={formatNumber(stats.failedResponsesLast7Days)}
          icon={TrendingUp}
          hint="Câu trả lời bị lỗi"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
        <div className="rounded-[26px] bg-po-surface-muted/70 p-5 ring-1 ring-po-border/70">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-po-text">Top intent 30 ngày</p>
              <p className="mt-1 text-xs leading-5 text-po-text-muted">
                Nhóm câu hỏi AI nhận nhiều nhất, kèm số lần có dẫn nguồn.
              </p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/80">
              <MessageCircle className="size-4" />
            </span>
          </div>

          {intents.length === 0 ? (
            <EmptyState
              icon={Bot}
              title="Chưa có dữ liệu intent"
              description="Khi chatbot xử lý câu hỏi, các chủ đề sẽ hiện ở đây."
            />
          ) : (
            <div className="mt-4 grid gap-3 rounded-2xl bg-white/70 p-4 ring-1 ring-po-border/70">
              {intents.slice(0, 3).map((item) => (
                <IntentBar key={item.intent} item={item} maxCount={maxCount} />
              ))}
            </div>
          )}
        </div>

        <div className="grid content-start gap-3">
          <AiNumber
            icon={MessageCircle}
            label="Cuộc trò chuyện có AI"
            detail="Số cuộc trò chuyện có tin nhắn trong 7 ngày qua."
            value={stats.activeConversationsLast7Days}
          />
          <AiNumber
            icon={Database}
            label="Câu trả lời dùng RAG"
            detail="Tổng số câu trả lời dựa trên tài liệu tham khảo."
            value={stats.ragResponses}
          />
        </div>
      </div>
    </div>
  )
}

function AiNumber({ icon: Icon, label, detail, value }: {
  icon: LucideIcon
  label: string
  detail: string
  value: number
}) {
  return (
    <div className="flex items-start gap-3 rounded-[22px] bg-white/85 p-4 ring-1 ring-po-border/80">
      <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-po-text">{label}</p>
        <p className="mt-1 text-xs leading-5 text-po-text-muted">{detail}</p>
      </div>
      <p className="text-xl font-extrabold tabular-nums text-po-primary">{formatNumber(value)}</p>
    </div>
  )
}
