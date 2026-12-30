import type { LucideIcon } from "lucide-react"
import { BellRing, Bot, PawPrint, Stethoscope } from "lucide-react"

import MiniStat from "@/components/dashboard/admin/behavior/MiniStat"
import { customerCode, customerName, initialsOf } from "@/components/dashboard/admin/customerName"
import { formatDateTime, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AdminUserBehaviorItem } from "@/types"

const DORMANT_STYLE = "bg-slate-100 text-slate-600 ring-slate-200"
const SEGMENT_STYLES: Record<string, string> = {
  champion: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  returning: "bg-sky-50 text-sky-700 ring-sky-200",
  activated: "bg-violet-50 text-violet-700 ring-violet-200",
  exploring: "bg-amber-50 text-amber-700 ring-amber-200",
  dormant: DORMANT_STYLE,
}

function scoreColor(score: number) {
  if (score >= 70) return "bg-emerald-600"
  return score >= 40 ? "bg-po-primary" : "bg-amber-400"
}

function describeActivity(user: AdminUserBehaviorItem) {
  if (user.isReturning) return "Đã quay lại"
  return user.totalActions > 0 ? `${user.activeDays} ngày hoạt động` : "Cần kích hoạt"
}

export default function UserBehaviorCard({ user }: { user: AdminUserBehaviorItem }) {
  const name = customerName(user.fullName, user.userId)

  return (
    <article className="rounded-[22px] bg-[#fffaf5] p-4 ring-1 ring-orange-100/80 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md hover:shadow-orange-100/50">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#173b33] text-xs font-extrabold text-white shadow-sm shadow-emerald-950/10">
            {initialsOf(name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-po-text">{name}</p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-po-text-subtle">
              {customerCode(user.userId)}
            </p>
            <p className="mt-1 truncate text-xs font-semibold text-po-text-muted">
              {user.petNames.length > 0 ? `Thú cưng: ${user.petNames.join(", ")}` : "Chưa có thú cưng"}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 rounded-xl px-2.5 py-1.5 text-[10px] font-extrabold ring-1",
            SEGMENT_STYLES[user.segment] ?? DORMANT_STYLE,
          )}
        >
          {user.segmentLabel}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <MiniStat label="Hành động" value={formatNumber(user.totalActions)} />
        <MiniStat label="Phiên" value={formatNumber(user.sessions)} />
        <MiniStat label="Hội thoại" value={formatNumber(user.conversations)} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <UsedFeature isUsed={user.hasPet} label="Thú cưng" icon={PawPrint} />
        <UsedFeature isUsed={user.ownerMessages > 0} label="AI" icon={Bot} />
        <UsedFeature isUsed={user.medicalNotes > 0} label="Ghi chú" icon={Stethoscope} />
        <UsedFeature isUsed={user.remindersCreated > 0} label="Nhắc lịch" icon={BellRing} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold text-po-text-muted">
            <span>Điểm gắn kết</span>
            <span className="text-po-text">{user.engagementScore}</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white ring-1 ring-orange-100">
            <div
              className={cn("h-full rounded-full", scoreColor(user.engagementScore))}
              style={{ width: `${user.engagementScore}%` }}
            />
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs font-extrabold text-po-text">
            {user.lastActivityAt ? formatDateTime(user.lastActivityAt) : "Chưa hoạt động"}
          </p>
          <p className="mt-1 text-[10px] font-semibold text-po-text-subtle">{describeActivity(user)}</p>
        </div>
      </div>
    </article>
  )
}

function UsedFeature({ isUsed, label, icon: Icon }: { isUsed: boolean; label: string; icon: LucideIcon }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[9px] font-extrabold ring-1",
        isUsed ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-50 text-slate-400 ring-slate-200",
      )}
    >
      <Icon className="size-3" />
      {label}
    </span>
  )
}
