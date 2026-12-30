import { ArrowRight, Bell, Lightbulb, PawPrint, Sparkles } from "lucide-react"
import { Link } from "react-router-dom"

import { useProfile } from "@/hooks/useAuthQueries"
import { usePromotionOffers } from "@/hooks/usePremium"

const CARE_TIPS = [
  "Cân thú cưng mỗi tháng giúp phát hiện sớm vấn đề sức khỏe.",
  "Đặt lịch tẩy giun và tiêm phòng định kỳ để bé luôn khỏe mạnh.",
  "Ghi lại lịch sử khám để bác sĩ nắm rõ tình trạng của bé.",
  "Khám sức khỏe tổng quát 6 tháng/lần là thói quen tốt cho thú cưng.",
  "Cập nhật cân nặng đều đặn để theo dõi chế độ ăn phù hợp.",
]

/** Another one every day. */
function tipOfTheDay(now: Date) {
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86_400_000)
  return CARE_TIPS[dayOfYear % CARE_TIPS.length]
}

function greetingAt(hour: number) {
  if (hour < 11) return "Chào buổi sáng"
  return hour < 18 ? "Chào buổi chiều" : "Chào buổi tối"
}

interface WelcomeBannerProps {
  /** What needs attention; missing while that is not known. */
  statusLine?: string
}

export default function WelcomeBanner({ statusLine }: WelcomeBannerProps) {
  const { data: profile } = useProfile()
  const { data: offers } = usePromotionOffers()

  const now = new Date()
  const firstName = profile?.fullName?.trim().split(/\s+/).at(-1) || "bạn"

  return (
    <section className="po-hero-in relative overflow-hidden rounded-[28px] text-po-text shadow-sm shadow-orange-200/25 ring-1 ring-po-border/70">
      <img
        src="/hero-pets-new.png"
        alt="Bác sĩ thú y đang kiểm tra sức khỏe cho chó trong phòng khám"
        className="absolute inset-0 h-full w-full object-cover object-right"
      />
      <div className="absolute inset-0 bg-[linear-gradient(100deg,_rgba(255,250,243,0.97)_0%,_rgba(255,248,239,0.92)_44%,_rgba(255,247,237,0.5)_70%,_rgba(255,247,237,0.05)_100%)]" />

      <div className="relative max-w-xl p-6 md:p-8">
        <p className="po-hero-item inline-flex items-center gap-2 rounded-full bg-po-primary-soft px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-po-primary ring-1 ring-po-border/60">
          <PawPrint className="size-3.5" />
          {greetingAt(now.getHours())}, {firstName}
        </p>
        <h2 className="po-hero-item mt-4 text-2xl font-extrabold leading-[1.1] md:text-4xl">
          Chăm sóc thú cưng bắt đầu từ những việc nhỏ.
        </h2>

        {statusLine ? (
          <p className="po-hero-item mt-3 inline-flex items-center gap-2 text-sm font-semibold text-po-text md:text-[15px]">
            <Bell className="size-4 shrink-0 text-po-primary" />
            {statusLine}
          </p>
        ) : null}

        {offers?.trialEligible ? (
          <Link
            to="/dashboard/owner/ai-plan"
            className="po-hero-item group mt-5 flex w-full max-w-md items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 text-left text-white shadow-lg shadow-orange-950/25 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <Sparkles className="size-5 po-sparkle" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold">
                Trợ lý AI cho thú cưng — dùng thử {offers.trialDays} ngày miễn phí
              </span>
              <span className="block text-xs text-white/85">Tư vấn sâu, gửi ảnh cho AI xem, phản hồi nhanh hơn.</span>
            </span>
            <ArrowRight className="size-5 shrink-0 transition group-hover:translate-x-1" />
          </Link>
        ) : null}

        <p className="po-hero-item mt-4 inline-flex items-start gap-2 rounded-xl bg-white/70 px-3.5 py-2 text-xs font-medium text-po-text-muted ring-1 ring-po-border/60 backdrop-blur md:text-[13px]">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
          <span>
            <span className="font-bold text-po-text">Mẹo hôm nay: </span>
            {tipOfTheDay(now)}
          </span>
        </p>
      </div>
    </section>
  )
}
