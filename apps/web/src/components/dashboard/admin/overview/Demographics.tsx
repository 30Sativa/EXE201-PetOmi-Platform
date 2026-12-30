import { CalendarDays, MapPin, type LucideIcon } from "lucide-react"

import EmptyState from "@/components/ui/EmptyState"
import { formatNumber, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AdminUserDemographics, DemographicBucketItem } from "@/types"

const BAR_COLORS = [
  "bg-po-primary",
  "bg-po-success",
  "bg-sky-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-po-text-muted",
]

const share = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0)
const highestCount = (items: DemographicBucketItem[]) => Math.max(...items.map((item) => item.count), 1)

/** An empty group has no bar, a small one still has a visible one. */
const barSize = (count: number, highest: number, smallest: number) =>
  count === 0 ? "0%" : `${Math.max(smallest, Math.round((count / highest) * 100))}%`

const describe = (items: DemographicBucketItem[]) => items.map((item) => `${item.label} ${item.count}`).join(", ")

function countKnown(items: DemographicBucketItem[], totalUsers: number) {
  if (items.length === 0) return 0
  return Math.max(0, totalUsers - (items.find((item) => item.key === "unknown")?.count ?? 0))
}

interface DemographicsProps {
  demographics: AdminUserDemographics
  totalUsers: number
}

export default function Demographics({ demographics, totalUsers }: DemographicsProps) {
  const { ageGroups, locations } = demographics
  const usersWithAge = countKnown(ageGroups, totalUsers)
  const usersWithLocation = countKnown(locations, totalUsers)

  return (
    <div className="grid gap-7 lg:grid-cols-2 lg:divide-x lg:divide-po-border/80">
      <section className="min-w-0 lg:pr-7">
        <ChartHeading
          icon={CalendarDays}
          iconClassName="bg-po-primary-soft text-po-primary"
          title="Phân bố độ tuổi"
          subtitle={`${formatNumber(usersWithAge)}/${formatNumber(totalUsers)} hồ sơ có ngày sinh`}
          percent={share(usersWithAge, totalUsers)}
        />
        {totalUsers === 0 || ageGroups.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Chưa có dữ liệu độ tuổi"
            description="Biểu đồ sẽ cập nhật khi có tài khoản trong hệ thống."
          />
        ) : (
          <AgeChart items={ageGroups} />
        )}
      </section>

      <section className="min-w-0 lg:pl-7">
        <ChartHeading
          icon={MapPin}
          iconClassName="bg-po-success-soft text-po-success"
          title="Phân bố nơi ở"
          subtitle={`Top tỉnh/thành theo ${formatNumber(usersWithLocation)} hồ sơ có địa chỉ`}
          percent={share(usersWithLocation, totalUsers)}
        />
        {totalUsers === 0 || locations.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="Chưa có dữ liệu nơi ở"
            description="Biểu đồ sẽ cập nhật khi người dùng hoàn thiện địa chỉ."
          />
        ) : (
          <LocationChart items={locations} totalUsers={totalUsers} />
        )}
      </section>
    </div>
  )
}

function ChartHeading({ icon: Icon, iconClassName, title, subtitle, percent }: {
  icon: LucideIcon
  iconClassName: string
  title: string
  subtitle: string
  percent: number
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl", iconClassName)}>
          <Icon className="size-4" />
        </span>
        <div>
          <h3 className="text-base font-extrabold text-po-text">{title}</h3>
          <p className="mt-1 text-xs leading-5 text-po-text-muted">{subtitle}</p>
        </div>
      </div>
      <span className="shrink-0 text-sm font-extrabold text-po-text">{formatPercent(percent)}</span>
    </div>
  )
}

function AgeChart({ items }: { items: DemographicBucketItem[] }) {
  const highest = highestCount(items)

  return (
    <div className="mt-6 overflow-x-auto pb-1">
      <div
        className="grid min-w-[430px] grid-cols-6 gap-3"
        role="img"
        aria-label={`Phân bố độ tuổi: ${describe(items)}`}
      >
        {items.map((item, index) => (
          <div key={item.key} className="grid min-w-0 grid-rows-[24px_144px_36px] gap-2 text-center">
            <span className="text-xs font-extrabold tabular-nums text-po-text">{formatNumber(item.count)}</span>
            <div className="flex items-end justify-center border-b border-po-border bg-po-surface-muted/45 px-2 pt-2">
              <div
                className={cn(
                  "w-full max-w-10 rounded-t-md transition-[height] duration-300",
                  BAR_COLORS[index % BAR_COLORS.length],
                )}
                style={{ height: barSize(item.count, highest, 8) }}
              />
            </div>
            <span className="text-[11px] font-semibold leading-4 text-po-text-muted">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function LocationChart({ items, totalUsers }: { items: DemographicBucketItem[]; totalUsers: number }) {
  const highest = highestCount(items)

  return (
    <div className="mt-6 grid gap-3" role="img" aria-label={`Phân bố nơi ở: ${describe(items)}`}>
      {items.map((item, index) => (
        <div key={item.key}>
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="truncate font-semibold text-po-text" title={item.label}>{item.label}</span>
            <span className="shrink-0 font-extrabold tabular-nums text-po-text">
              {formatNumber(item.count)} · {formatPercent(share(item.count, totalUsers))}
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-md bg-po-surface-muted">
            <div
              className={cn(
                "h-full rounded-md transition-[width] duration-300",
                BAR_COLORS[(index + 1) % BAR_COLORS.length],
              )}
              style={{ width: barSize(item.count, highest, 4) }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
