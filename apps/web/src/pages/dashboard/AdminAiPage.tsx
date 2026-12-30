import { useQuery } from "@tanstack/react-query"
import {
  AlertCircle,
  Bot,
  Database,
  FileText,
  Gauge,
  MessageCircle,
  ShieldCheck,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"

import IntentBar from "@/components/dashboard/admin/IntentBar"
import QueryContent from "@/components/dashboard/admin/QueryContent"
import StatCard from "@/components/dashboard/StatCard"
import EmptyState from "@/components/ui/EmptyState"
import { formatNumber, formatPercent } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { getAdminDashboardApi } from "@/services/admin.service"
import type { AdminAiStats, AiIntentStatItem } from "@/types"

const cardClass = "rounded-[30px] bg-white/92 p-5 shadow-sm shadow-orange-200/15 ring-1 ring-po-border/80 md:p-6"

export default function AdminAiPage() {
  const dashboard = useQuery({
    queryKey: queryKeys.admin.dashboard,
    queryFn: getAdminDashboardApi,
    refetchOnMount: "always",
  })

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <section className="overflow-hidden rounded-[30px] bg-white/94 p-5 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 md:p-8">
        <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.13em] text-po-primary">
          <span className="grid size-7 place-items-center rounded-xl bg-po-primary-soft ring-1 ring-po-border/80">
            <Bot className="size-3.5" />
          </span>
          Vận hành AI
        </div>
        <h2 className="mt-6 max-w-2xl text-3xl font-extrabold leading-[1.08] text-po-text md:text-5xl">
          Theo dõi <span className="text-po-primary">trợ lý AI</span>
          <br />
          và chất lượng trả lời.
        </h2>
        <p className="mt-6 max-w-xl text-sm font-medium leading-7 text-po-text-muted md:text-base md:leading-8">
          Trang này tổng hợp các chỉ số của trợ lý AI để bạn nắm được mức sử dụng, tỷ lệ câu trả lời có dẫn nguồn tài
          liệu và những chủ đề người dùng hỏi nhiều nhất.
        </p>
      </section>

      <QueryContent query={dashboard}>
        {({ aiStats, aiIntentStats }) => (
          <>
            <Numbers stats={aiStats} />
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
              <Topics intents={aiIntentStats} />
              <Quality stats={aiStats} />
            </div>
          </>
        )}
      </QueryContent>
    </div>
  )
}

function Numbers({ stats }: { stats: AdminAiStats }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Câu trả lời AI (7 ngày)"
        value={formatNumber(stats.aiResponsesLast7Days)}
        icon={MessageCircle}
        hint={`${formatNumber(stats.totalAiResponses)} câu trả lời từ trước đến nay`}
      />
      <StatCard
        label="Tỷ lệ trả lời có dẫn nguồn"
        value={formatPercent(stats.ragUsageRate)}
        icon={Database}
        hint={`${formatNumber(stats.ragResponsesLast7Days)} câu / 7 ngày`}
      />
      <StatCard
        label="Câu trả lời có tài liệu"
        value={formatNumber(stats.sourceBackedResponsesLast7Days)}
        icon={FileText}
        hint={`Trung bình ${formatNumber(stats.averageChunksUsedLast7Days)} đoạn tài liệu / câu`}
      />
      <StatCard
        label="Câu trả lời lỗi (7 ngày)"
        value={formatNumber(stats.failedResponsesLast7Days)}
        icon={AlertCircle}
        hint={`${formatNumber(stats.totalTokensLast7Days)} lượt xử lý đã dùng`}
      />
    </div>
  )
}

function Topics({ intents }: { intents: AiIntentStatItem[] }) {
  const maxCount = Math.max(...intents.map((item) => item.count), 1)

  return (
    <section className={cardClass}>
      <SectionHeading
        icon={TrendingUp}
        title="Chủ đề được hỏi nhiều"
        subtitle="Những nhóm câu hỏi mà người dùng gửi cho trợ lý AI nhiều nhất."
      />
      {intents.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="Chưa có dữ liệu"
          description="Khi người dùng bắt đầu trò chuyện, các chủ đề được hỏi sẽ hiển thị ở đây."
          className="mt-6 rounded-[24px] bg-po-surface-muted/60"
        />
      ) : (
        <div className="mt-6 grid gap-4">
          {intents.map((item) => (
            <article key={item.intent} className="rounded-[22px] bg-white/82 p-5 ring-1 ring-po-border/75">
              <IntentBar item={item} maxCount={maxCount} />
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function Quality({ stats }: { stats: AdminAiStats }) {
  const numbers = [
    {
      label: "Cuộc trò chuyện có AI",
      detail: "Số cuộc trò chuyện có tin nhắn trong 7 ngày qua.",
      value: stats.activeConversationsLast7Days,
      icon: MessageCircle,
    },
    {
      label: "Câu trả lời có dẫn nguồn",
      detail: "Tổng số câu trả lời dựa trên tài liệu tham khảo.",
      value: stats.ragResponses,
      icon: Database,
    },
    {
      label: "Lượt xử lý (7 ngày)",
      detail: "Tổng khối lượng AI đã xử lý để tạo câu trả lời.",
      value: stats.totalTokensLast7Days,
      icon: Gauge,
    },
  ]

  return (
    <section className={`${cardClass} self-start`}>
      <SectionHeading
        icon={ShieldCheck}
        title="Chất lượng trả lời"
        subtitle="Các chỉ số giúp phát hiện sớm khi AI thiếu dữ liệu hoặc trả lời chưa tốt."
      />
      <div className="mt-6 grid gap-3">
        {numbers.map(({ label, detail, value, icon: Icon }) => (
          <article key={label} className="flex items-center gap-4 rounded-[22px] bg-white/82 p-4 ring-1 ring-po-border/75">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/80">
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-po-text">{label}</p>
              <p className="mt-1 text-xs leading-5 text-po-text-muted">{detail}</p>
            </div>
            <span className="shrink-0 text-2xl font-extrabold tabular-nums text-po-primary">{formatNumber(value)}</span>
          </article>
        ))}
      </div>
    </section>
  )
}

function SectionHeading({ icon: Icon, title, subtitle }: { icon: LucideIcon; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <h2 className="text-2xl font-extrabold leading-tight text-po-text">{title}</h2>
        <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-po-text-muted">{subtitle}</p>
      </div>
    </div>
  )
}
