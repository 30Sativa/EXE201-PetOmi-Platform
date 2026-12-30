import { ChartNoAxesCombined } from "lucide-react"

import StatusBadge from "@/components/ui/StatusBadge"
import { formatNumber } from "@/lib/format"
import type { AdminAlertStatsResponse } from "@/types"

interface SystemPulseProps {
  alerts: AdminAlertStatsResponse
  actionsToday?: number
}

export default function SystemPulse({ alerts, actionsToday }: SystemPulseProps) {
  const signals = [
    {
      label: "Cảnh báo mức cao",
      detail: alerts.high > 0 ? "Cần xử lý ngay trong hệ thống" : "Không có cảnh báo mức cao",
      value: formatNumber(alerts.high),
      variant: alerts.high > 0 ? ("danger" as const) : ("success" as const),
    },
    {
      label: "Tổng cảnh báo",
      detail: "Tổng tình huống cảnh báo toàn hệ thống",
      value: formatNumber(alerts.total),
      variant: alerts.total > 0 ? ("warning" as const) : ("success" as const),
    },
    {
      label: "Nhật ký hôm nay",
      detail: "Số hành động được ghi lại trong ngày",
      value: actionsToday === undefined ? "-" : formatNumber(actionsToday),
      variant: "warning" as const,
    },
  ]

  return (
    <div className="grid gap-3">
      {signals.map(({ label, detail, value, variant }) => (
        <div
          key={label}
          className="flex items-start justify-between gap-3 rounded-2xl bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70"
        >
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/80">
              <ChartNoAxesCombined className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-po-text">{label}</p>
              <p className="mt-1 text-xs leading-5 text-po-text-muted">{detail}</p>
            </div>
          </div>
          <StatusBadge variant={variant} label={value} />
        </div>
      ))}
    </div>
  )
}
