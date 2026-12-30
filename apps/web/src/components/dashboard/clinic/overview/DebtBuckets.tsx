import QueryState from "@/components/dashboard/clinic/QueryState"
import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import type { useBillingSummary } from "@/hooks/useBillingQueries"
import { formatCompactCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"

import PanelLink from "./PanelLink"

export default function DebtBuckets({ summary }: { summary: ReturnType<typeof useBillingSummary> }) {
  return (
    <ClinicPanel
      title="Nhóm công nợ"
      description="Ưu tiên hóa đơn tồn lâu trước khi đóng ngày."
      action={<PanelLink to="/dashboard/clinic/billing">Mở thu ngân</PanelLink>}
    >
      <QueryState query={summary} errorTitle="Chưa tải được công nợ">
        {({ aging0To7Days, aging8To30Days, aging31PlusDays }) => (
          <div className="grid gap-3 md:grid-cols-3">
            {[
              { label: "0-7 ngày", bucket: aging0To7Days },
              { label: "8-30 ngày", bucket: aging8To30Days },
              { label: "31+ ngày", bucket: aging31PlusDays, isOverdue: true },
            ].map(({ label, bucket, isOverdue }) => (
              <div key={label} className="rounded-2xl bg-po-surface-muted/55 px-4 py-3 ring-1 ring-po-border/70">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-po-text-subtle">{label}</p>
                <p className={cn("mt-2 text-lg font-extrabold", isOverdue ? "text-po-danger" : "text-po-text")}>{formatCompactCurrency(bucket.amount)}</p>
                <p className="mt-1 text-xs font-semibold text-po-text-muted">{bucket.count} hóa đơn</p>
              </div>
            ))}
          </div>
        )}
      </QueryState>
    </ClinicPanel>
  )
}
