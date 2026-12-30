import { useState } from "react"
import { ArrowUpDown, Eye, ReceiptText } from "lucide-react"

import OwnerBlock from "@/components/dashboard/admin/subscriptions/OwnerBlock"
import PaymentDetailModal from "@/components/dashboard/admin/subscriptions/PaymentDetailModal"
import PaymentExport from "@/components/dashboard/admin/subscriptions/PaymentExport"
import PremiumHeading from "@/components/dashboard/admin/subscriptions/PremiumHeading"
import { describePremiumStatus } from "@/components/dashboard/admin/subscriptions/subscriptionDisplay"
import EmptyState from "@/components/ui/EmptyState"
import Pagination from "@/components/ui/Pagination"
import SelectMenu from "@/components/ui/SelectMenu"
import StatusBadge from "@/components/ui/StatusBadge"
import { formatCurrency, formatDateTime } from "@/lib/format"
import { paginate } from "@/lib/paginate"
import type { AdminChatSubscriptionPaymentItemResponse } from "@/types"

type Payment = AdminChatSubscriptionPaymentItemResponse
type PaymentSort = "newest" | "oldest" | "amount-desc" | "amount-asc"

const SORTS: Array<{ value: PaymentSort; label: string }> = [
  { value: "newest", label: "Mới nhất" },
  { value: "oldest", label: "Cũ nhất" },
  { value: "amount-desc", label: "Số tiền cao nhất" },
  { value: "amount-asc", label: "Số tiền thấp nhất" },
]

const timeOf = (payment: Payment) => new Date(payment.createdAt).getTime()

const COMPARE: Record<PaymentSort, (left: Payment, right: Payment) => number> = {
  newest: (left, right) => timeOf(right) - timeOf(left),
  oldest: (left, right) => timeOf(left) - timeOf(right),
  "amount-desc": (left, right) => right.amount - left.amount,
  "amount-asc": (left, right) => left.amount - right.amount,
}

interface PaymentHistoryProps {
  payments: Payment[]
  revenue: number
}

export default function PaymentHistory({ payments, revenue }: PaymentHistoryProps) {
  const [sort, setSort] = useState<PaymentSort>("newest")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<Payment | null>(null)
  const { items, meta } = paginate([...payments].sort(COMPARE[sort]), page, pageSize)

  return (
    <section className="rounded-[28px] bg-white p-5 shadow-sm shadow-orange-200/15 ring-1 ring-po-border/80 md:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <PremiumHeading
          icon={ReceiptText}
          title="Giao dịch gần đây"
          detail={`${payments.length} giao dịch gần nhất theo số tiền, voucher và chủ tài khoản.`}
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SelectMenu
            ariaLabel="Sắp xếp giao dịch"
            value={sort}
            options={SORTS}
            leadingIcon={ArrowUpDown}
            onChange={(nextSort) => {
              setSort(nextSort)
              setPage(1)
            }}
            className="sm:w-52"
            triggerClassName="rounded-2xl font-bold"
          />
          <div className="rounded-2xl bg-po-primary-soft px-4 py-3 text-sm font-extrabold text-po-primary ring-1 ring-orange-100">
            {formatCurrency(revenue)}
          </div>
        </div>
      </div>

      <PaymentExport />

      <div className="mt-5 grid gap-3">
        {items.map((payment) => (
          <PaymentRow key={payment.paymentId} payment={payment} onView={() => setSelected(payment)} />
        ))}
        {items.length === 0 ? (
          <EmptyState icon={ReceiptText} title="Chưa có giao dịch" description="Chưa có giao dịch thanh toán Premium." />
        ) : null}
      </div>
      <Pagination
        meta={meta}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size)
          setPage(1)
        }}
      />

      {selected ? <PaymentDetailModal payment={selected} onClose={() => setSelected(null)} /> : null}
    </section>
  )
}

function PaymentRow({ payment, onView }: { payment: Payment; onView: () => void }) {
  return (
    <article className="grid gap-3 rounded-[20px] border border-po-border bg-po-surface-muted/30 p-4 lg:grid-cols-[150px_minmax(0,1fr)_150px_130px_130px_40px] lg:items-center">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-po-text-subtle">Mã GD</p>
        <p className="mt-1 truncate text-sm font-extrabold text-po-primary">{payment.paymentReference}</p>
      </div>
      <OwnerBlock owner={payment} />
      <div>
        <p className="font-extrabold text-po-text">{formatCurrency(payment.amount)}</p>
        {payment.discountAmount ? (
          <p className="text-xs font-bold text-po-success">Giảm {formatCurrency(payment.discountAmount)}</p>
        ) : null}
      </div>
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-po-text-subtle">Voucher</p>
        <p className="mt-1 text-sm font-semibold text-po-text-muted">{payment.voucherCode ?? "-"}</p>
      </div>
      <div>
        <StatusBadge {...describePremiumStatus(payment.status)} />
        <p className="mt-2 text-xs font-semibold text-po-text-muted">{formatDateTime(payment.createdAt)}</p>
      </div>
      <button
        type="button"
        onClick={onView}
        title="Xem chi tiết giao dịch"
        aria-label={`Xem chi tiết giao dịch ${payment.paymentReference}`}
        className="inline-flex size-10 items-center justify-center rounded-full border border-po-border bg-white text-po-text-muted transition hover:text-po-primary"
      >
        <Eye className="size-4" />
      </button>
    </article>
  )
}
