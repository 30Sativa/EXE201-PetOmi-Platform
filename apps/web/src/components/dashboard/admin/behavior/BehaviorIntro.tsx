import type { LucideIcon } from "lucide-react"
import { Activity, Target, TrendingUp, UsersRound, Zap } from "lucide-react"

import { formatNumber, formatPercent } from "@/lib/format"
import type { AdminUserBehaviorSummary } from "@/types"

export default function BehaviorIntro({ summary }: { summary?: AdminUserBehaviorSummary }) {
  return (
    <section className="relative overflow-hidden rounded-[24px] bg-[#14372f] px-5 py-5 text-white shadow-xl shadow-emerald-950/10 md:px-6 md:py-6">
      <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-[#f49a62]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-emerald-300/10 blur-3xl" />

      <div className="relative grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(440px,0.85fr)] xl:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.15em] text-emerald-50 ring-1 ring-white/15">
            <Activity className="size-3.5 text-[#ffad78]" />
            Phân tích sản phẩm
          </div>
          <h2 className="mt-3 max-w-3xl text-2xl font-extrabold leading-[1.1] tracking-[-0.02em] md:text-3xl">
            Hiểu người dùng đang làm gì,
            <span className="text-[#ffad78]"> biết sản phẩm cần đổi ở đâu.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-emerald-50/75">
            Theo dõi hành trình từ tạo tài khoản đến tạo pet, sử dụng dịch vụ và quay lại. Các tín hiệu bên dưới được
            tạo trực tiếp từ hành vi trong hệ thống.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <IntroNumber
            label="Người dùng hoạt động"
            value={summary && formatNumber(summary.activeUsers)}
            detail={summary && `${formatPercent(summary.engagementRate)} tổng tài khoản`}
            icon={UsersRound}
          />
          <IntroNumber
            label="Đã kích hoạt"
            value={summary && formatNumber(summary.activatedUsers)}
            detail={summary && `${formatPercent(summary.activationRate)} đạt giá trị cốt lõi`}
            icon={Target}
          />
          <IntroNumber
            label="Quay lại sử dụng"
            value={summary && formatPercent(summary.returnRate)}
            detail={summary && `${formatNumber(summary.returningUsers)} người dùng`}
            icon={TrendingUp}
          />
          <IntroNumber
            label="Trung bình mỗi ngày"
            value={summary && formatNumber(summary.averageDailyActiveUsers)}
            detail="Người dùng hoạt động / ngày"
            icon={Zap}
          />
        </div>
      </div>
    </section>
  )
}

interface IntroNumberProps {
  label: string
  /** Left out while the numbers are not known. */
  value?: string
  detail?: string
  icon: LucideIcon
}

function IntroNumber({ label, value = "-", detail = "Chưa có dữ liệu", icon: Icon }: IntroNumberProps) {
  return (
    <div className="rounded-[22px] bg-white/9 p-4 ring-1 ring-white/12 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-50/65">{label}</p>
        <Icon className="size-4 text-[#ffad78]" />
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-1 text-[11px] font-medium text-emerald-50/60">{detail}</p>
    </div>
  )
}
