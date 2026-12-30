import StatusBadge from "@/components/ui/StatusBadge"
import { formatCurrency } from "@/lib/format"
import type { ChatSubscriptionPlanResponse } from "@/types"

export default function PlanCard({ plan }: { plan: ChatSubscriptionPlanResponse }) {
  const features = [
    { label: "Mức sử dụng", value: plan.code.toLowerCase() === "premium" ? "Mở rộng" : "Cơ bản" },
    { label: "Tư vấn chuyên sâu", value: plan.deepRagEnabled ? "Có" : "Không" },
    { label: "Gửi ảnh", value: plan.imageUploadEnabled ? "Có" : "Không" },
    { label: "Tốc độ phản hồi", value: plan.priorityLevel > 0 ? "Ưu tiên" : "Tiêu chuẩn" },
  ]

  return (
    <article className="rounded-[22px] border border-po-border bg-po-surface-muted/35 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-base font-extrabold text-po-text">{plan.name}</h4>
          <p className="mt-1 text-xs font-extrabold uppercase tracking-[0.12em] text-po-text-subtle">{plan.code}</p>
        </div>
        <StatusBadge label={plan.isActive ? "Đang bật" : "Đã tắt"} variant={plan.isActive ? "success" : "default"} />
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <p className="text-2xl font-extrabold text-po-primary">{formatCurrency(plan.priceMonthly)}</p>
        <p className="text-xs font-bold text-po-text-muted">{plan.billingCycleDays} ngày</p>
      </div>
      <dl className="mt-4 grid gap-2 text-sm font-semibold text-po-text-muted">
        {features.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-3">
            <dt>{label}</dt>
            <dd className="text-po-text">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}
