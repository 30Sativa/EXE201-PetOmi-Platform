import { useQuery } from "@tanstack/react-query"
import { CircleCheckBig, Clock3, Crown, Layers3, Sparkles, WalletCards } from "lucide-react"

import QueryContent from "@/components/dashboard/admin/QueryContent"
import PaymentHistory from "@/components/dashboard/admin/subscriptions/PaymentHistory"
import PlanCard from "@/components/dashboard/admin/subscriptions/PlanCard"
import PremiumHeading from "@/components/dashboard/admin/subscriptions/PremiumHeading"
import RecentSubscriptions from "@/components/dashboard/admin/subscriptions/RecentSubscriptions"
import MetricCard from "@/components/dashboard/MetricCard"
import EmptyState from "@/components/ui/EmptyState"
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { getAdminChatSubscriptionsApi } from "@/services/chat-subscription.service"
import type { AdminChatSubscriptionsResponse } from "@/types"

/** The API gives no more than this in one answer, and no totals. The texts say that the numbers are about these. */
const MAX_ITEMS = 200

export default function AdminChatSubscriptionsPage() {
  const premium = useQuery({
    queryKey: queryKeys.admin.chatSubscriptions,
    queryFn: () => getAdminChatSubscriptionsApi(MAX_ITEMS),
    refetchOnMount: "always",
  })
  const premiumPlan = premium.data?.plans.find((plan) => plan.code.toLowerCase() === "premium")

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <section className="rounded-[28px] bg-[#14372f] p-5 text-white shadow-lg shadow-emerald-950/10 ring-1 ring-[#14372f]/90 md:p-6">
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-50 ring-1 ring-white/15">
              <Crown className="size-3.5 text-[#ffad78]" />
              AI Premium
            </div>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight md:text-3xl">
              Quản lý gói chat AI và doanh thu Premium
            </h2>
            <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-emerald-50/70">
              Theo dõi gói dịch vụ, thanh toán và trạng thái đăng ký theo tài khoản chủ nuôi.
            </p>
          </div>

          {premiumPlan ? (
            <div className="rounded-[22px] bg-white/10 p-4 ring-1 ring-white/12">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-50/65">Giá Premium</p>
              <p className="mt-2 text-3xl font-extrabold text-[#ffad78]">{formatCurrency(premiumPlan.priceMonthly)}</p>
              <p className="mt-1 text-xs font-bold text-emerald-50/70">
                Mức sử dụng mở rộng · chu kỳ {premiumPlan.billingCycleDays} ngày
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <QueryContent query={premium}>{(data) => <PremiumOverview {...data} />}</QueryContent>
    </div>
  )
}

function PremiumOverview({ plans, subscriptions, payments }: AdminChatSubscriptionsResponse) {
  const withStatus = (status: string) => payments.filter((payment) => payment.status.toLowerCase() === status)
  const paidPayments = withStatus("paid")
  const revenue = paidPayments.reduce((total, payment) => total + payment.amount, 0)
  const successRate = payments.length > 0 ? (paidPayments.length / payments.length) * 100 : 0

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={Layers3}
          tone="info"
          label="Gói đang hoạt động"
          value={formatNumber(subscriptions.filter((subscription) => subscription.isActive).length)}
          hint={`Trong ${subscriptions.length} đăng ký gần nhất`}
          className="bg-white"
        />
        <MetricCard
          icon={Clock3}
          tone="warning"
          label="Chờ thanh toán"
          value={formatNumber(withStatus("pending").length)}
          hint={`Trong ${payments.length} giao dịch gần nhất`}
          className="bg-white"
        />
        <MetricCard
          icon={WalletCards}
          tone="success"
          label="Doanh thu đã thu"
          value={formatCurrency(revenue)}
          hint={`Từ ${payments.length} giao dịch gần nhất`}
          className="bg-white"
        />
        <MetricCard
          icon={CircleCheckBig}
          tone="success"
          label="Tỷ lệ thành công"
          value={formatPercent(successRate)}
          hint={`${paidPayments.length}/${payments.length} giao dịch gần nhất đã thanh toán`}
          className="bg-white"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="rounded-[28px] bg-white p-5 shadow-sm shadow-orange-200/15 ring-1 ring-po-border/80 md:p-6">
          <PremiumHeading
            icon={Sparkles}
            title="Các gói dịch vụ"
            detail="Hai mức sử dụng Free/Premium theo tài khoản."
          />
          <div className="mt-5 grid gap-3">
            {plans.map((plan) => (
              <PlanCard key={plan.planId} plan={plan} />
            ))}
            {plans.length === 0 ? (
              <EmptyState icon={Sparkles} title="Chưa có gói" description="Chưa có gói chat AI nào đang bật." />
            ) : null}
          </div>
        </section>

        <RecentSubscriptions subscriptions={subscriptions} />
      </div>

      <PaymentHistory payments={payments} revenue={revenue} />
    </>
  )
}
