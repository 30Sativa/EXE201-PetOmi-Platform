import type { LucideIcon } from "lucide-react"
import { Clock3, MessageCircleMore, Stethoscope, UserRoundCheck } from "lucide-react"

import { formatMinutes, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AdminUserBehaviorSummary } from "@/types"

export default function BehaviorTotals({ summary }: { summary: AdminUserBehaviorSummary }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Total
        label="Tài khoản mới"
        value={summary.newUsers}
        detail={`${formatNumber(summary.usersInDataset)} tài khoản trong tập dữ liệu`}
        icon={UserRoundCheck}
        className="bg-orange-50 text-po-primary ring-orange-100"
      />
      <Total
        label="Lượt truy cập"
        value={summary.totalSessions}
        detail={`Tính theo phiên đăng nhập, ${formatMinutes(summary.averageSessionMinutes)} / phiên`}
        icon={Clock3}
        className="bg-emerald-50 text-emerald-700 ring-emerald-100"
      />
      <Total
        label="Hội thoại AI"
        value={summary.conversations}
        detail={`${formatNumber(summary.ownerMessages)} tin nhắn từ người dùng`}
        icon={MessageCircleMore}
        className="bg-violet-50 text-violet-700 ring-violet-100"
      />
      <Total
        label="Hành động chăm sóc"
        value={summary.medicalNotes + summary.remindersCreated}
        detail={`${formatNumber(summary.medicalNotes)} ghi chú · ${formatNumber(summary.remindersCreated)} nhắc lịch`}
        icon={Stethoscope}
        className="bg-sky-50 text-sky-700 ring-sky-100"
      />
    </section>
  )
}

interface TotalProps {
  label: string
  value: number
  detail: string
  icon: LucideIcon
  /** The colours of the icon. */
  className: string
}

function Total({ label, value, detail, icon: Icon, className }: TotalProps) {
  return (
    <article className="rounded-[24px] bg-white p-5 shadow-sm shadow-orange-200/15 ring-1 ring-po-border/80">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-po-text-muted">{label}</p>
          <p className="mt-3 text-2xl font-extrabold tracking-tight text-po-text">{formatNumber(value)}</p>
          <p className="mt-1.5 text-[11px] font-medium leading-5 text-po-text-subtle">{detail}</p>
        </div>
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl ring-1", className)}>
          <Icon className="size-5" />
        </span>
      </div>
    </article>
  )
}
