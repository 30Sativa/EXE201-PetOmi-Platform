import { useQuery } from "@tanstack/react-query"
import { CreditCard } from "lucide-react"

import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import QueryState from "@/components/dashboard/clinic/QueryState"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { formatCurrency, formatDate } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { getBillingRevenueTrendApi } from "@/services/clinic-billing.service"

export default function RevenueByDay({ fromDate, toDate }: { fromDate: string; toDate: string }) {
  const { clinicId } = useCurrentClinic()
  const range = { fromDate: fromDate || undefined, toDate: toDate || undefined }
  const trendQuery = useQuery({
    queryKey: queryKeys.clinic(clinicId).billing.revenueTrend(range),
    queryFn: () => getBillingRevenueTrendApi(clinicId, range),
  })
  const trend = trendQuery.data

  return (
    <ClinicPanel
      title="Doanh thu theo ngày"
      description={trend ? `${formatDate(trend.fromDate)} - ${formatDate(trend.toDate)}` : undefined}
      action={trend ? <StatusBadge variant="info" label={`${trend.points.length} ngày`} /> : null}
    >
      <QueryState query={trendQuery} errorTitle="Chưa tải được doanh thu">
        {({ points, totalRevenue }) =>
          points.length === 0 ? (
            <EmptyState icon={CreditCard} title="Chưa có doanh thu" description="Khoảng ngày này chưa ghi nhận hóa đơn đã thanh toán." className="py-8" />
          ) : (
            <div className="grid gap-2">
              {points.map((point) => (
                <div key={point.date} className="grid gap-3 rounded-2xl bg-po-surface-muted/60 p-4 sm:grid-cols-[150px_1fr_auto] sm:items-center">
                  <div>
                    <p className="text-sm font-bold text-po-text">{formatDate(point.date)}</p>
                    <p className="text-xs text-po-text-muted">{point.paidInvoiceCount} hóa đơn</p>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-po-primary"
                      style={{ width: `${Math.min(100, (point.revenue / Math.max(1, totalRevenue)) * 100)}%` }}
                    />
                  </div>
                  <p className="text-sm font-extrabold text-po-text">{formatCurrency(point.revenue)}</p>
                </div>
              ))}
            </div>
          )
        }
      </QueryState>
    </ClinicPanel>
  )
}
