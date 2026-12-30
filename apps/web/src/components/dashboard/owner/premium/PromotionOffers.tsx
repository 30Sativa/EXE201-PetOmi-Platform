import type { ReactNode } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Copy, Gift, Loader2, Percent, Sparkles, Users, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import { copyText } from "@/components/dashboard/owner/sharing/healthShare"
import { usePromotionOffers } from "@/hooks/usePremium"
import { getErrorMessage } from "@/lib/apiError"
import { queryKeys } from "@/lib/queryKeys"
import { cn } from "@/lib/utils"
import { activateTrialApi, getReferralInfoApi } from "@/services/promotion.service"

/** The free trial, the discount for early users and the referral code. Nothing at all when none applies. */
export default function PromotionOffers() {
  const queryClient = useQueryClient()
  const { data: offers } = usePromotionOffers()
  const { data: referral } = useQuery({
    queryKey: queryKeys.premium.referral,
    queryFn: getReferralInfoApi,
    staleTime: 60_000,
  })

  const startTrial = useMutation({
    mutationFn: activateTrialApi,
    onSuccess: ({ trialDays }) => toast.success(`Đã kích hoạt dùng thử Premium ${trialDays} ngày!`),
    onError: (error) => toast.error(getErrorMessage(error, "Không thể kích hoạt dùng thử, vui lòng thử lại sau.")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.premium.all }),
  })

  if (!offers) return null
  if (!offers.trialEligible && !(offers.earlyBirdEnabled && offers.earlyBirdEligible) && !offers.referralEnabled) return null

  const referralCode = referral?.referralCode || offers.referralCode

  return (
    <section className="rounded-2xl bg-white px-4 py-3.5 ring-1 ring-po-border/80">
      <div className="grid gap-3 lg:grid-cols-[190px_minmax(0,1fr)] lg:items-center">
        <div className="flex items-center gap-3 border-b border-po-border/70 pb-3 lg:border-r lg:border-b-0 lg:pb-0 lg:pr-4">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <Sparkles className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-po-text">Ưu đãi của bạn</h2>
            <p className="mt-0.5 text-xs text-po-text-muted">Quyền lợi đang áp dụng</p>
          </div>
        </div>

        <div
          className="grid gap-x-6 gap-y-3"
          style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))" }}
        >
          {offers.trialEligible ? (
            <Offer icon={Gift} title={`Dùng thử Premium ${offers.trialDays} ngày`} detail="Không cần thanh toán">
              <button
                type="button"
                disabled={startTrial.isPending}
                onClick={() => startTrial.mutate()}
                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-po-primary px-3 text-xs font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-50"
              >
                {startTrial.isPending ? <Loader2 className="size-3.5 animate-spin" /> : null}
                Dùng thử
              </button>
            </Offer>
          ) : null}

          {offers.earlyBirdEnabled ? (
            <Offer
              icon={Percent}
              title={`Giảm ${offers.earlyBirdDiscountPercent}% cho Early Users`}
              detail={`Áp dụng trong ${offers.earlyBirdCycles} kỳ đầu`}
            >
              <span
                className={cn(
                  "inline-flex h-7 shrink-0 items-center rounded-full px-2.5 text-[11px] font-semibold",
                  offers.earlyBirdEligible ? "bg-amber-100 text-amber-700" : "bg-po-surface-muted text-po-text-subtle",
                )}
              >
                {offers.earlyBirdEligible ? "Đủ điều kiện" : "Đã kết thúc"}
              </span>
            </Offer>
          ) : null}

          {offers.referralEnabled ? (
            <Offer
              icon={Users}
              title="Giới thiệu bạn bè"
              detail={
                referral?.successfulReferrals
                  ? `${referral.successfulReferrals} lượt giới thiệu thành công`
                  : "Nhận thêm mức sử dụng AI"
              }
            >
              <div className="flex shrink-0 items-center gap-1.5">
                <code className="max-w-24 truncate rounded-full bg-po-surface-muted px-2.5 py-1.5 text-xs font-bold text-po-text">
                  {referralCode}
                </code>
                <button
                  type="button"
                  onClick={() => void copyText(referralCode, "Đã sao chép mã giới thiệu")}
                  aria-label="Sao chép mã giới thiệu"
                  title="Sao chép mã giới thiệu"
                  className="inline-flex size-8 items-center justify-center rounded-full bg-po-primary text-white transition hover:bg-po-primary-hover"
                >
                  <Copy className="size-3.5" />
                </button>
              </div>
            </Offer>
          ) : null}
        </div>
      </div>
    </section>
  )
}

interface OfferProps {
  icon: LucideIcon
  title: string
  detail: string
  children: ReactNode
}

function Offer({ icon: Icon, title, detail, children }: OfferProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-po-text">{title}</p>
        <p className="mt-0.5 truncate text-xs text-po-text-muted">{detail}</p>
      </div>
      {children}
    </div>
  )
}
