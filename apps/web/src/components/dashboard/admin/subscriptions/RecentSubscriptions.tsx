import { useState } from "react"
import { UserRound } from "lucide-react"

import OwnerBlock from "@/components/dashboard/admin/subscriptions/OwnerBlock"
import PremiumHeading from "@/components/dashboard/admin/subscriptions/PremiumHeading"
import { describePremiumStatus } from "@/components/dashboard/admin/subscriptions/subscriptionDisplay"
import EmptyState from "@/components/ui/EmptyState"
import Pagination from "@/components/ui/Pagination"
import StatusBadge from "@/components/ui/StatusBadge"
import { formatDateTime } from "@/lib/format"
import { paginate } from "@/lib/paginate"
import type { AdminChatSubscriptionItemResponse } from "@/types"

const PAGE_SIZE = 6

export default function RecentSubscriptions({ subscriptions }: { subscriptions: AdminChatSubscriptionItemResponse[] }) {
  const [page, setPage] = useState(1)
  const { items, meta } = paginate(subscriptions, page, PAGE_SIZE)

  return (
    <section className="rounded-[28px] bg-white p-5 shadow-sm shadow-orange-200/15 ring-1 ring-po-border/80 md:p-6">
      <PremiumHeading
        icon={UserRound}
        title="Gói đăng ký gần đây"
        detail={`${subscriptions.length} đăng ký mới nhất theo tài khoản chủ nuôi.`}
      />
      <div className="mt-5 grid gap-3">
        {items.map((subscription) => (
          <article
            key={subscription.subscriptionId}
            className="grid gap-3 rounded-[20px] border border-po-border bg-po-surface-muted/30 p-4 md:grid-cols-[minmax(0,1fr)_120px_150px] md:items-center"
          >
            <OwnerBlock owner={subscription} />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-po-text-subtle">Gói</p>
              <p className="mt-1 text-sm font-extrabold text-po-text">{subscription.planName}</p>
            </div>
            <div className="md:text-right">
              <StatusBadge {...describePremiumStatus(subscription.status)} />
              <p className="mt-2 text-xs font-semibold text-po-text-muted">{formatDateTime(subscription.expiresAt)}</p>
            </div>
          </article>
        ))}
        {items.length === 0 ? (
          <EmptyState icon={UserRound} title="Chưa có đăng ký" description="Chưa có đăng ký Premium trong dữ liệu." />
        ) : null}
      </div>
      <Pagination meta={meta} onPageChange={setPage} />
    </section>
  )
}
