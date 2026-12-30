import { useEffect, useRef, useState } from "react"
import { Crown, X } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { useAuth } from "@/contexts/AuthContext"
import { useNotifications } from "@/contexts/NotificationContext"
import { usePremiumStatus } from "@/hooks/usePremium"

const PLANS_PATH = "/dashboard/owner/ai-plan"

/**
 * Shown to owners who have used up the free plan and not upgraded. Once closed it stays away until the browser tab is
 * closed, whatever the reminder preferences say.
 */
export default function AbandonedUpgradeBanner() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { notifications } = useNotifications()
  const { data: status } = usePremiumStatus()

  const storageKey = `petomi.abandonedUpgrade.dismissed.${user?.id}`
  const [isDismissed, setIsDismissed] = useState(() => sessionStorage.getItem(storageKey) === "1")

  const shownIds = useRef(new Set<string>())
  useEffect(() => {
    for (const { id, title, message, data, isRead } of notifications) {
      if (isRead || data?.reminderType !== "AbandonedUpgrade" || shownIds.current.has(id)) continue
      shownIds.current.add(id)
      toast(title, { id, description: message, action: { label: "Nâng cấp", onClick: () => navigate(PLANS_PATH) } })
    }
  }, [navigate, notifications])

  if (isDismissed || !status || status.isPremium || status.usage.remainingMessages > 0) return null

  const handleDismiss = () => {
    sessionStorage.setItem(storageKey, "1")
    setIsDismissed(true)
  }

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-3 rounded-[24px] border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-3.5 shadow-sm shadow-orange-200/30 ring-1 ring-amber-100"
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
        <Crown className="size-5" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold text-po-text">Bạn đã bỏ dở nâng cấp Premium</p>
        <p className="mt-0.5 text-xs font-medium text-po-text-muted">
          Bạn đã dùng hết mức sử dụng Free trong chu kỳ này. Nâng cấp Premium để mở rộng mức sử dụng và tiếp tục tư vấn.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Link
          to={PLANS_PATH}
          className="inline-flex h-9 items-center gap-2 rounded-full bg-po-primary px-4 text-sm font-semibold text-white shadow-sm shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-po-primary-hover"
        >
          Tiếp tục ngay
        </Link>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Để sau"
          className="inline-flex size-9 items-center justify-center rounded-full text-po-text-subtle transition hover:bg-white/70 hover:text-po-text"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  )
}
