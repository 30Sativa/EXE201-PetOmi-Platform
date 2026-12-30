import { Check, CheckCircle2, CreditCard, Crown, MessageSquare, Sparkles, X } from "lucide-react"

import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ChatSubscriptionPlanResponse } from "@/types"

interface PlanCardProps {
  plan: ChatSubscriptionPlanResponse
  isCurrent: boolean
  /** The account has Premium already, whichever way it got it. */
  hasPremium: boolean
  onUpgrade: () => void
}

export default function PlanCard({ plan, isCurrent, hasPremium, onUpgrade }: PlanCardProps) {
  const isPremium = plan.code.toLowerCase() === "premium"

  return (
    <article
      className={cn(
        "relative flex flex-col rounded-3xl border p-5 transition",
        isPremium
          ? "border-po-primary/40 bg-po-primary-soft/30 shadow-sm shadow-orange-200/20"
          : "border-po-border bg-white",
      )}
    >
      {isPremium ? (
        <span className="absolute -top-2.5 right-5 inline-flex items-center gap-1 rounded-full bg-po-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white shadow-sm">
          <Sparkles className="size-3" />
          Phổ biến
        </span>
      ) : null}

      <div className="flex items-center gap-3">
        <span
          className={cn(
            "grid size-11 place-items-center rounded-2xl",
            isPremium ? "bg-po-primary text-white" : "bg-po-surface-muted text-po-text-muted",
          )}
        >
          {isPremium ? <Crown className="size-5" /> : <MessageSquare className="size-5" />}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-lg font-bold text-po-text">{plan.name}</h3>
            {isCurrent ? (
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-po-primary ring-1 ring-po-border">
                Đang dùng
              </span>
            ) : null}
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-po-text-subtle">{plan.code}</p>
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-1">
        <span className="text-3xl font-bold text-po-text">
          {plan.priceMonthly > 0 ? formatCurrency(plan.priceMonthly) : "Miễn phí"}
        </span>
        {plan.priceMonthly > 0 ? <span className="text-sm font-medium text-po-text-subtle">/ tháng</span> : null}
      </div>

      <p className="mt-2 text-sm leading-6 text-po-text-muted">
        {isPremium
          ? "Mức sử dụng mở rộng cho toàn bộ tài khoản, kèm phản hồi ưu tiên, tư vấn chuyên sâu theo hồ sơ và hỗ trợ gửi ảnh."
          : "Mức sử dụng cơ bản để trải nghiệm PetOmi AI và hỏi nhanh về chăm sóc thú cưng."}
      </p>

      <ul className="mt-4 grid gap-2.5 text-sm">
        <Feature label={isPremium ? "Mức sử dụng mở rộng" : "Mức sử dụng cơ bản"} isIncluded />
        <Feature label="Tư vấn sâu theo hồ sơ của bé" isIncluded={plan.deepRagEnabled} />
        <Feature label="Gửi ảnh cho AI xem" isIncluded={plan.imageUploadEnabled} />
        <Feature
          label={plan.priorityLevel > 0 ? "Phản hồi ưu tiên, nhanh hơn" : "Tốc độ phản hồi tiêu chuẩn"}
          isIncluded={plan.priorityLevel > 0}
        />
      </ul>

      <div className="mt-auto pt-5">
        {isPremium ? (
          <button
            type="button"
            onClick={onUpgrade}
            disabled={hasPremium}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-po-primary px-4 text-sm font-bold text-white shadow-sm shadow-orange-200/40 transition hover:bg-po-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {hasPremium ? <CheckCircle2 className="size-4" /> : <CreditCard className="size-4" />}
            {hasPremium ? "Premium đang hoạt động" : "Nâng cấp Premium"}
          </button>
        ) : (
          <div className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-po-surface-muted px-4 text-sm font-bold text-po-text-muted">
            <CheckCircle2 className="size-4 text-po-success" />
            Gói mặc định
          </div>
        )}
      </div>
    </article>
  )
}

function Feature({ label, isIncluded }: { label: string; isIncluded: boolean }) {
  return (
    <li className="flex items-center gap-2.5">
      <span
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-full",
          isIncluded ? "bg-po-success-soft text-po-success" : "bg-po-surface-muted text-po-text-subtle",
        )}
      >
        {isIncluded ? <Check className="size-3" /> : <X className="size-3" />}
      </span>
      <span className={cn(isIncluded ? "text-po-text" : "text-po-text-subtle line-through")}>{label}</span>
    </li>
  )
}
