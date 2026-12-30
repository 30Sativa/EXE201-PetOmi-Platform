import type { LucideIcon } from "lucide-react"
import { ChartNoAxesCombined, MessageCircle, MousePointerClick, UserPlus } from "lucide-react"

import CampaignTable from "@/components/dashboard/admin/cta-report/CampaignTable"
import ClicksPerDay from "@/components/dashboard/admin/cta-report/ClicksPerDay"
import {
  CALLS_TO_ACTION,
  CAMPAIGN,
  clickRate,
  resultOf,
  sumUp,
  type CallToAction,
} from "@/components/dashboard/admin/cta-report/ctaCampaign"
import CtaComparison from "@/components/dashboard/admin/cta-report/CtaComparison"
import AdminPageHeader from "@/components/dashboard/AdminPageHeader"
import { formatNumber, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

export default function AdminCtaReportPage() {
  const total = sumUp(CAMPAIGN)
  const chat = resultOf("chat")
  const signup = resultOf("signup")

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <AdminPageHeader
        kicker="Marketing · A/B test"
        title="Báo cáo A/B Test CTA"
        description="So sánh hiệu quả 2 lời kêu gọi hành động trong tuần (Thứ 2 → Thứ 7) để chọn CTA tốt nhất."
        icon={ChartNoAxesCombined}
        metrics={[
          { label: "Tổng lượt tiếp cận", value: total.impressions, icon: MessageCircle },
          { label: "Tổng lượt click vào web", value: total.clicks, icon: MousePointerClick },
          { label: "CTR trung bình", value: formatPercent(clickRate(total), 2), icon: ChartNoAxesCombined },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CtaNumber
          callToAction="chat"
          label="Tiếp cận — Chat với AI"
          value={formatNumber(chat.impressions)}
          hint="Thứ 2 · Thứ 3 · Thứ 4"
          icon={MessageCircle}
        />
        <CtaNumber
          callToAction="chat"
          label="CTR — Chat với AI ngay"
          value={formatPercent(clickRate(chat), 2)}
          hint={`${formatNumber(chat.clicks)} lượt click vào web`}
          icon={MousePointerClick}
        />
        <CtaNumber
          callToAction="signup"
          label="Tiếp cận — Đăng ký"
          value={formatNumber(signup.impressions)}
          hint="Thứ 5 · Thứ 6 · Thứ 7"
          icon={UserPlus}
        />
        <CtaNumber
          callToAction="signup"
          label="CTR — Đăng ký ngay"
          value={formatPercent(clickRate(signup), 2)}
          hint={`${formatNumber(signup.clicks)} lượt click vào web`}
          icon={MousePointerClick}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <ClicksPerDay />
        <CtaComparison />
      </div>

      <CampaignTable />
    </div>
  )
}

interface CtaNumberProps {
  callToAction: CallToAction
  label: string
  value: string
  hint: string
  icon: LucideIcon
}

function CtaNumber({ callToAction, label, value, hint, icon: Icon }: CtaNumberProps) {
  const { soft, text } = CALLS_TO_ACTION[callToAction]

  return (
    <div className="rounded-[22px] bg-white/90 p-5 shadow-sm shadow-orange-200/15 ring-1 ring-po-border/80 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold leading-5 text-po-text">{label}</p>
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl", soft, text)}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className={cn("mt-5 text-3xl font-extrabold leading-none tabular-nums", text)}>{value}</p>
      <p className="mt-3 text-xs font-medium leading-5 text-po-text-muted">{hint}</p>
    </div>
  )
}
