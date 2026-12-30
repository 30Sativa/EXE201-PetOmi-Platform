import { Trophy } from "lucide-react"

import {
  CALLS_TO_ACTION,
  clickRate,
  resultOf,
  type CallToAction,
} from "@/components/dashboard/admin/cta-report/ctaCampaign"
import { formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

export default function CtaComparison() {
  const chatRate = clickRate(resultOf("chat"))
  const signupRate = clickRate(resultOf("signup"))
  const winner = chatRate >= signupRate ? "chat" : "signup"
  const lowerRate = Math.min(chatRate, signupRate)
  const lead = lowerRate === 0 ? 0 : ((Math.max(chatRate, signupRate) - lowerRate) / lowerRate) * 100

  return (
    <section className="rounded-[28px] bg-white/92 p-5 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 md:p-6">
      <p className="text-sm font-semibold text-po-text">Đối đầu: CTA nào thắng?</p>

      <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <TotalClicks callToAction="chat" />
        <span className="text-sm font-extrabold text-po-text-subtle">VS</span>
        <TotalClicks callToAction="signup" />
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl bg-po-success-soft px-4 py-3 ring-1 ring-po-border/50">
        <Trophy className="mt-0.5 size-5 shrink-0 text-po-success" />
        <p className="text-sm leading-6 text-po-text">
          CTA <strong>“{CALLS_TO_ACTION[winner].label}”</strong> hiệu quả hơn — tỉ lệ click (CTR) cao hơn khoảng{" "}
          <strong>{formatNumber(Math.round(lead))}%</strong>. Nên ưu tiên dùng CTA này cho các bài đăng tiếp theo.
        </p>
      </div>
    </section>
  )
}

function TotalClicks({ callToAction }: { callToAction: CallToAction }) {
  const { label, soft, text } = CALLS_TO_ACTION[callToAction]

  return (
    <div className={cn("rounded-2xl px-3 py-4 text-center ring-1 ring-po-border/60", soft)}>
      <p className="text-xs font-semibold text-po-text-muted">{label}</p>
      <p className={cn("mt-2 text-2xl font-extrabold tabular-nums", text)}>
        {formatNumber(resultOf(callToAction).clicks)}
      </p>
      <p className="mt-0.5 text-[11px] text-po-text-muted">tổng lượt click</p>
    </div>
  )
}
