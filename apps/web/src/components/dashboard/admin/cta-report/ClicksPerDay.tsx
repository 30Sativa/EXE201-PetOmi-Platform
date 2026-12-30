import {
  CALLS_TO_ACTION,
  CAMPAIGN,
  clickRate,
} from "@/components/dashboard/admin/cta-report/ctaCampaign"
import { formatNumber, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

const mostClicks = Math.max(1, ...CAMPAIGN.map((day) => day.clicks))

export default function ClicksPerDay() {
  return (
    <section className="rounded-[28px] bg-white/92 p-5 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-po-text">Lượt click vào web theo ngày</p>
          <p className="mt-1 text-xs leading-5 text-po-text-muted">
            Cột càng cao = càng nhiều người bấm vào web từ bài đăng hôm đó.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold text-po-text-muted">
          {Object.values(CALLS_TO_ACTION).map(({ label, bar }) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", bar)} /> {label}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mt-6 overflow-hidden rounded-2xl bg-po-surface-muted/30 px-3 pb-3 pt-4 ring-1 ring-po-border/60 sm:px-5">
        <div className="pointer-events-none absolute inset-x-4 bottom-10 top-8 grid grid-rows-4 sm:inset-x-6">
          <span className="border-t border-po-border/70" />
          <span className="border-t border-po-border/60" />
          <span className="border-t border-po-border/50" />
          <span className="border-t border-po-border/40" />
        </div>
        <div className="relative grid h-[240px] grid-cols-6 items-end gap-2 sm:gap-5">
          {CAMPAIGN.map((day) => {
            const { label, bar } = CALLS_TO_ACTION[day.callToAction]
            return (
              <div key={day.day} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
                <span className="text-xs font-bold tabular-nums text-po-text">{formatNumber(day.clicks)}</span>
                <div
                  className={cn("w-full max-w-[58px] rounded-t-lg shadow-sm transition-all hover:brightness-95", bar)}
                  style={{ height: Math.max(16, Math.round((day.clicks / mostClicks) * 170)) }}
                  title={`${label} · ${formatNumber(day.clicks)} click · CTR ${formatPercent(clickRate(day), 2)}`}
                />
                <span className="text-xs font-semibold text-po-text-muted">{day.day}</span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
