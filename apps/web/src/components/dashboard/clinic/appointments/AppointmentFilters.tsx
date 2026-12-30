import TabFilter from "@/components/ui/TabFilter"
import { APPOINTMENT_STATUSES } from "@/lib/clinicDisplay"
import { toDateInputValue } from "@/lib/format"
import { cn } from "@/lib/utils"

export interface AppointmentFilterValues {
  status: string
  date: string
  search: string
}

const STATUS_TABS = [{ value: "", label: "Tất cả" }, ...APPOINTMENT_STATUSES]

const inDays = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toDateInputValue(date)
}

interface AppointmentFiltersProps {
  filters: AppointmentFilterValues
  onChange: (filters: AppointmentFilterValues) => void
}

export default function AppointmentFilters({ filters, onChange }: AppointmentFiltersProps) {
  const days = [
    { value: "", label: "Tất cả ngày" },
    { value: inDays(0), label: "Hôm nay" },
    { value: inDays(1), label: "Ngày mai" },
  ]

  return (
    <div className="grid gap-3">
      <TabFilter tabs={STATUS_TABS} activeTab={filters.status} onChange={(status) => onChange({ ...filters, status })} className="w-full" />
      <div className="grid gap-2 lg:grid-cols-[minmax(260px,1fr)_auto] lg:items-center">
        <input
          type="search"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
          placeholder="Tìm pet, chủ nuôi, dịch vụ hoặc mã lịch"
          aria-label="Tìm lịch hẹn"
          className="h-10 min-w-0 rounded-full border border-po-border bg-white px-4 text-sm font-semibold text-po-text outline-none transition placeholder:text-po-text-muted/70 focus:border-po-primary focus:ring-2 focus:ring-po-primary/20"
        />
        <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[24px] bg-po-surface-muted/60 p-2 ring-1 ring-po-border/60">
          {days.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={filters.date === value}
              onClick={() => onChange({ ...filters, date: value })}
              className={cn(
                "inline-flex h-10 items-center rounded-full border px-3 text-xs font-bold transition",
                filters.date === value
                  ? "border-po-primary bg-po-primary-soft text-po-primary"
                  : "border-po-border bg-white text-po-text-muted hover:border-po-primary/60 hover:text-po-primary",
              )}
            >
              {label}
            </button>
          ))}
          <label className="flex h-10 w-fit shrink-0 items-center gap-2 rounded-full border border-po-border bg-white px-3 text-xs font-bold text-po-text-muted">
            Ngày
            <input
              type="date"
              value={filters.date}
              onChange={(event) => onChange({ ...filters, date: event.target.value })}
              className="h-8 rounded-xl border border-po-border bg-white px-2 text-sm font-semibold text-po-text outline-none focus:border-po-primary focus:ring-2 focus:ring-po-primary/20"
            />
          </label>
        </div>
      </div>
    </div>
  )
}
