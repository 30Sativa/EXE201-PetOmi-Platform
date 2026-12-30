import { useState } from "react"
import { Bot, Sparkles } from "lucide-react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import DashboardSection from "@/components/dashboard/DashboardSection"
import CheckoutModal from "@/components/dashboard/owner/premium/CheckoutModal"
import PaymentModal from "@/components/dashboard/owner/premium/PaymentModal"
import PlanCard from "@/components/dashboard/owner/premium/PlanCard"
import PlanOverview from "@/components/dashboard/owner/premium/PlanOverview"
import PromotionOffers from "@/components/dashboard/owner/premium/PromotionOffers"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import { isPaid, usePremiumStatus } from "@/hooks/usePremium"
import type { ChatSubscriptionPaymentResponse, ChatSubscriptionPlanResponse } from "@/types"

export default function OwnerAiPlanPage() {
  const status = usePremiumStatus()
  const [chosenPlan, setChosenPlan] = useState<ChatSubscriptionPlanResponse | null>(null)
  const [payment, setPayment] = useState<ChatSubscriptionPaymentResponse | null>(null)

  const showPayment = (created: ChatSubscriptionPaymentResponse) => {
    if (!isPaid(created)) toast.success("Đã tạo mã thanh toán. Quét QR để hoàn tất nâng cấp nhé!")
    setPayment(created)
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-po-primary-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-po-primary">
            <Sparkles className="size-3" />
            PetOmi AI
          </span>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-po-text md:text-4xl">Gói PetOmi AI</h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-po-text-muted md:text-base">
            Một mức sử dụng dùng chung cho toàn bộ tài khoản. Khi chat, bạn vẫn chọn thú cưng để AI dùng đúng hồ sơ sức
            khỏe của bé.
          </p>
        </div>

        <Link
          to="/dashboard/owner/chat"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-po-border bg-white px-4 text-sm font-semibold text-po-text transition hover:bg-po-surface-muted"
        >
          <Bot className="size-4 text-po-primary" />
          Quay lại Chat
        </Link>
      </div>

      <PromotionOffers />

      <WhenLoaded query={status}>
        {(current) => (
          <>
            <PlanOverview status={current} />

            <DashboardSection
              title="Chọn gói AI"
              subtitle="Free có mức sử dụng cơ bản. Premium mở rộng mức sử dụng, ưu tiên phản hồi và tư vấn chuyên sâu cho tất cả các bé."
            >
              <div className="grid gap-4 md:grid-cols-2">
                {current.plans.map((plan) => (
                  <PlanCard
                    key={plan.planId}
                    plan={plan}
                    isCurrent={plan.code.toLowerCase() === current.currentPlanCode.toLowerCase()}
                    hasPremium={current.isPremium}
                    onUpgrade={() => setChosenPlan(plan)}
                  />
                ))}
                {current.plans.length === 0 ? (
                  <p className="rounded-2xl bg-po-surface-muted px-4 py-6 text-center text-sm font-semibold text-po-text-muted md:col-span-2">
                    Chưa có gói nào khả dụng.
                  </p>
                ) : null}
              </div>
            </DashboardSection>
          </>
        )}
      </WhenLoaded>

      {chosenPlan && !payment ? (
        <CheckoutModal
          priceMonthly={chosenPlan.priceMonthly}
          onCreated={showPayment}
          onClose={() => setChosenPlan(null)}
        />
      ) : null}
      {payment ? (
        <PaymentModal
          key={payment.paymentId}
          payment={payment}
          onRenewed={showPayment}
          onChangeVoucher={() => setPayment(null)}
          onClose={() => {
            setPayment(null)
            setChosenPlan(null)
          }}
        />
      ) : null}
    </div>
  )
}
