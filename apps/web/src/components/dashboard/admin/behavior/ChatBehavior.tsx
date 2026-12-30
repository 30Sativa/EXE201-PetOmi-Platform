import type { ReactNode } from "react"
import { Bot, MessageCircleMore, Sparkles, UsersRound } from "lucide-react"

import BehaviorPanel from "@/components/dashboard/admin/behavior/BehaviorPanel"
import { customerName, initialsOf } from "@/components/dashboard/admin/customerName"
import { formatNumber, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"
import type {
  AdminTopChatUserItem,
  AdminTopQuestionItem,
  AdminUserBehaviorResponse,
} from "@/types"

type ChatTopics = AdminUserBehaviorResponse["chatAnalytics"]["topTopics"]

const TOPIC_COLORS = ["bg-po-primary", "bg-emerald-600"]
const MAX_ROWS = 6

export default function ChatBehavior({ chatAnalytics, summary }: Pick<AdminUserBehaviorResponse, "chatAnalytics" | "summary">) {
  return (
    <BehaviorPanel
      title="Người dùng đang hỏi gì?"
      subtitle="Tổng hợp trực tiếp từ câu hỏi gửi cho AI trong khoảng thời gian đã chọn."
      icon={MessageCircleMore}
      action={
        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-emerald-700 ring-1 ring-emerald-200">
          {formatNumber(chatAnalytics.totalQuestions)} câu hỏi
        </span>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ChatNumber label="Người đã chat" value={chatAnalytics.uniqueChatUsers} detail="Tài khoản có gửi câu hỏi" />
        <ChatNumber label="Câu hỏi / người" value={chatAnalytics.questionsPerChatUser} detail="Mức sử dụng trung bình" />
        <ChatNumber label="Câu hỏi / hội thoại" value={chatAnalytics.questionsPerConversation} detail="Độ sâu hội thoại" />
        <ChatNumber
          label="AI phản hồi"
          value={summary.aiResponses}
          detail={`${formatNumber(summary.conversations)} hội thoại`}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(280px,0.8fr)_minmax(360px,1.2fr)_minmax(260px,0.75fr)]">
        <TopTopics topics={chatAnalytics.topTopics.slice(0, MAX_ROWS)} />
        <TopQuestions questions={chatAnalytics.topQuestions.slice(0, MAX_ROWS)} />
        <TopChatUsers users={chatAnalytics.topUsers} />
      </div>
    </BehaviorPanel>
  )
}

function ChatNumber({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <div className="rounded-[18px] bg-po-surface-muted/60 p-4 ring-1 ring-po-border/65">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-po-text-subtle">{label}</p>
      <p className="mt-2 text-xl font-extrabold text-po-text">{formatNumber(value)}</p>
      <p className="mt-1 text-[11px] font-medium text-po-text-muted">{detail}</p>
    </div>
  )
}

function ColumnTitle({ title, detail, icon }: { title: string; detail: string; icon: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h4 className="text-sm font-extrabold">{title}</h4>
        <p className="mt-1 text-[11px] opacity-65">{detail}</p>
      </div>
      {icon}
    </div>
  )
}

function NothingYet({ text }: { text: string }) {
  return (
    <p className="rounded-2xl bg-white/75 p-4 text-center text-xs font-semibold text-po-text-muted ring-1 ring-po-border/60">
      {text}
    </p>
  )
}

function TopTopics({ topics }: { topics: ChatTopics }) {
  return (
    <div className="rounded-[22px] bg-po-surface-muted/65 p-4 text-po-text ring-1 ring-po-border/70">
      <ColumnTitle
        title="Top chủ đề"
        detail="Phân loại theo intent của câu hỏi"
        icon={<Bot className="size-4 text-po-primary" />}
      />
      <div className="mt-4 grid gap-3">
        {topics.length === 0 ? <NothingYet text="Chưa có chủ đề chat trong kỳ." /> : null}
        {topics.map((topic, index) => (
          <div key={topic.intent}>
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="flex min-w-0 items-center gap-2 font-bold">
                <i className={cn("size-2 shrink-0 rounded-full", TOPIC_COLORS[index] ?? "bg-amber-400")} />
                <span className="truncate">{topic.label}</span>
              </span>
              <span className="shrink-0 font-extrabold">{formatNumber(topic.questions)}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-po-primary" style={{ width: `${Math.max(3, topic.percentage)}%` }} />
            </div>
            <p className="mt-1 text-[10px] font-semibold text-po-text-subtle">
              {formatPercent(topic.percentage)} · {topic.users} người hỏi
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

function TopQuestions({ questions }: { questions: AdminTopQuestionItem[] }) {
  return (
    <div className="rounded-[22px] bg-white p-4 text-po-text ring-1 ring-po-border/80">
      <ColumnTitle
        title="Câu hỏi thường gặp / gần đây"
        detail="Câu giống nhau được gom lại và đếm số lần hỏi"
        icon={<Sparkles className="size-4 text-violet-600" />}
      />
      <div className="mt-4 grid gap-2.5">
        {questions.length === 0 ? <NothingYet text="Chưa có câu hỏi để tổng hợp." /> : null}
        {questions.map((question, index) => (
          <article
            key={`${question.question}-${index}`}
            className="flex items-start gap-2.5 rounded-2xl bg-po-surface-muted/65 p-3 ring-1 ring-po-border/60"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-white text-[10px] font-extrabold text-po-primary ring-1 ring-po-border">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold leading-5">{question.question}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] font-extrabold uppercase tracking-wide">
                <span className="rounded-full bg-violet-50 px-2 py-1 text-violet-700 ring-1 ring-violet-200">
                  {question.intentLabel}
                </span>
                <span className="text-po-text-subtle">
                  {question.askCount} lượt hỏi · {question.users} người
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

function TopChatUsers({ users }: { users: AdminTopChatUserItem[] }) {
  return (
    <div className="rounded-[22px] bg-[#173b33] p-4 text-white ring-1 ring-[#173b33]">
      <ColumnTitle
        title="Người hỏi nhiều nhất"
        detail="Xếp theo số câu hỏi"
        icon={<UsersRound className="size-4 text-[#ffad78]" />}
      />
      <div className="mt-4 grid gap-2">
        {users.length === 0 ? (
          <p className="rounded-2xl bg-white/8 p-4 text-center text-xs text-emerald-50/60">Chưa có người dùng chat.</p>
        ) : null}
        {users.map((user, index) => {
          const name = customerName(user.fullName, user.userId)
          return (
            <div key={user.userId} className="flex items-center gap-3 rounded-2xl bg-white/7 p-2.5 ring-1 ring-white/8">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/12 text-[10px] font-extrabold">
                {initialsOf(name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold">{name}</p>
                <p className="mt-0.5 truncate text-[10px] text-emerald-50/55">
                  {user.conversations} hội thoại · {user.activeDays} ngày
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-extrabold text-[#ffad78]">{formatNumber(user.questions)}</p>
                <p className="text-[8px] font-bold uppercase tracking-wide text-emerald-50/45">#{index + 1}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
