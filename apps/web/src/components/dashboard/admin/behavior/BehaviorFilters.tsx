import type { ComponentProps } from "react"
import { CalendarDays, RefreshCw } from "lucide-react"

import {
  getPresets,
  isSamePeriod,
  type BehaviorPeriod,
} from "@/components/dashboard/admin/behavior/behaviorPeriod"
import SelectMenu from "@/components/ui/SelectMenu"
import { cn } from "@/lib/utils"

export type DataOrigin = "all" | "real" | "synthetic"

const ORIGINS: Array<{ value: DataOrigin; label: string }> = [
  { value: "all", label: "Toàn bộ tài khoản" },
  { value: "real", label: "Tài khoản thường" },
  { value: "synthetic", label: "Tập phân tích nội bộ" },
]

interface BehaviorFiltersProps {
  period: BehaviorPeriod
  origin: DataOrigin
  isLoading: boolean
  onPeriodChange: (period: BehaviorPeriod) => void
  onOriginChange: (origin: DataOrigin) => void
  onRefresh: () => void
}

export default function BehaviorFilters({
  period,
  origin,
  isLoading,
  onPeriodChange,
  onOriginChange,
  onRefresh,
}: BehaviorFiltersProps) {
  return (
    <section className="rounded-[28px] bg-white p-4 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 md:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-po-text-subtle">Khoảng phân tích</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {getPresets().map((preset) => {
              const isChosen = isSamePeriod(preset.period, period)
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => onPeriodChange(preset.period)}
                  className={cn(
                    "h-9 rounded-xl px-3.5 text-xs font-bold transition",
                    isChosen
                      ? "bg-po-primary text-white shadow-sm shadow-orange-200/50"
                      : "bg-po-surface-muted text-po-text-muted hover:text-po-text",
                  )}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:flex xl:items-end">
          <DayField
            label="Từ ngày"
            value={period.fromDate}
            max={period.toDate}
            onChange={(event) => onPeriodChange({ ...period, fromDate: event.target.value })}
          />
          <DayField
            label="Đến ngày"
            value={period.toDate}
            min={period.fromDate}
            onChange={(event) => onPeriodChange({ ...period, toDate: event.target.value })}
          />
          <div className="grid gap-1.5 text-xs font-bold text-po-text-muted sm:col-span-2 xl:min-w-48">
            <span>Phạm vi tài khoản</span>
            <SelectMenu
              ariaLabel="Phạm vi tài khoản"
              value={origin}
              options={ORIGINS}
              onChange={onOriginChange}
              triggerClassName="h-11 bg-po-surface-muted font-semibold"
            />
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#173b33] px-4 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#0f2f28] disabled:cursor-wait disabled:opacity-70 sm:col-span-2 xl:col-span-1"
          >
            <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
            Làm mới
          </button>
        </div>
      </div>
    </section>
  )
}

function DayField({ label, ...input }: { label: string } & ComponentProps<"input">) {
  return (
    <label className="grid gap-1.5 text-xs font-bold text-po-text-muted">
      {label}
      <span className="relative">
        <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-po-text-subtle" />
        <input
          type="date"
          className="h-11 w-full rounded-xl bg-po-surface-muted pl-9 pr-3 text-sm font-semibold text-po-text outline-none ring-1 ring-po-border transition focus:ring-2 focus:ring-po-primary/35"
          {...input}
        />
      </span>
    </label>
  )
}
