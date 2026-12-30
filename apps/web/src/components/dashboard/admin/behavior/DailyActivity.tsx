import { BarChart3 } from "lucide-react"

import BehaviorPanel from "@/components/dashboard/admin/behavior/BehaviorPanel"
import MiniStat from "@/components/dashboard/admin/behavior/MiniStat"
import { formatDate, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AdminUserBehaviorDailyItem, AdminUserBehaviorResponse } from "@/types"

const CHART_HEIGHT = 176
const MAX_LABELS = 10

const BARS = [
  { key: "activeUsers", label: "Người hoạt động", unit: "người dùng hoạt động", color: "bg-po-primary" },
  { key: "sessions", label: "Truy cập", unit: "lượt truy cập", color: "bg-[#f49a62]" },
  { key: "conversations", label: "Hội thoại", unit: "hội thoại", color: "bg-emerald-700" },
] as const

const formatDay = (day: string) => formatDate(day, { day: "2-digit", month: "2-digit" })

export default function DailyActivity({ data }: { data: AdminUserBehaviorResponse }) {
  const days = data.dailyActivity
  const highest = Math.max(1, ...days.flatMap((day) => BARS.map((bar) => day[bar.key])))
  const daysPerLabel = Math.max(1, Math.ceil(days.length / MAX_LABELS))

  return (
    <BehaviorPanel
      title="Tổng quan truy cập"
      subtitle={`${formatDay(data.fromDate)} đến ${formatDay(data.toDate)} · so sánh lượt truy cập, người hoạt động và hội thoại.`}
      icon={BarChart3}
      action={
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-po-text-muted">
          {BARS.map((bar) => (
            <span key={bar.key} className="inline-flex items-center gap-1.5">
              <i className={cn("size-2.5 rounded-sm", bar.color)} /> {bar.label}
            </span>
          ))}
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <MiniStat label="Tổng truy cập" value={formatNumber(data.summary.totalSessions)} />
        <MiniStat
          label="Ngày cao nhất"
          value={`${formatNumber(Math.max(0, ...days.map((day) => day.sessions)))} phiên`}
        />
        <MiniStat label="TB người/ngày" value={formatNumber(data.summary.averageDailyActiveUsers)} />
      </div>

      <div className="relative mt-5 rounded-[20px] bg-[#fff8f1] px-4 pb-3 pt-4 ring-1 ring-orange-100/80">
        <div className="pointer-events-none absolute inset-x-4 top-8 bottom-10 grid grid-rows-3">
          <span className="border-t border-orange-100/80" />
          <span className="border-t border-orange-100/70" />
          <span className="border-t border-orange-100/60" />
        </div>
        <div
          className="relative grid h-[220px] items-end gap-1"
          style={{ gridTemplateColumns: `repeat(${Math.max(1, days.length)}, minmax(0, 1fr))` }}
        >
          {days.map((day, index) => (
            <Day
              key={day.date}
              day={day}
              highest={highest}
              label={index % daysPerLabel === 0 || index === days.length - 1 ? formatDay(day.date) : ""}
            />
          ))}
        </div>
      </div>
    </BehaviorPanel>
  )
}

function Day({ day, highest, label }: { day: AdminUserBehaviorDailyItem; highest: number; label: string }) {
  const date = formatDay(day.date)

  return (
    <div className="group relative flex min-w-0 flex-col items-center justify-end gap-2">
      <div className="relative flex w-full items-end justify-center gap-0.5" style={{ height: CHART_HEIGHT }}>
        {BARS.map((bar) => (
          <div
            key={bar.key}
            className={cn("w-[28%] rounded-t-[3px] transition group-hover:brightness-95", bar.color)}
            style={{ height: Math.max(3, (day[bar.key] / highest) * CHART_HEIGHT) }}
            title={`${date}: ${day[bar.key]} ${bar.unit}`}
          />
        ))}
        <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-44 -translate-x-1/2 rounded-xl bg-[#102e27] p-3 text-[11px] text-white shadow-xl group-hover:block">
          <p className="font-extrabold">{date}</p>
          <p className="mt-1 text-emerald-50/75">
            {day.sessions} lượt truy cập · {day.activeUsers} người hoạt động
          </p>
          <p className="text-emerald-50/75">
            {day.conversations} hội thoại · {day.ownerMessages} tin nhắn
          </p>
        </div>
      </div>
      <span className="h-4 text-[10px] font-semibold text-po-text-subtle">{label}</span>
    </div>
  )
}
