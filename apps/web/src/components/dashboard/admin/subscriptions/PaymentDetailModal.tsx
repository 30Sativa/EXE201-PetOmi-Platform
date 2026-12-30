import { describePremiumStatus, nameOfOwner } from "@/components/dashboard/admin/subscriptions/subscriptionDisplay"
import Modal from "@/components/ui/Modal"
import { formatCurrency, formatDateTime } from "@/lib/format"
import type { AdminChatSubscriptionPaymentItemResponse } from "@/types"

interface PaymentDetailModalProps {
  payment: AdminChatSubscriptionPaymentItemResponse
  onClose: () => void
}

export default function PaymentDetailModal({ payment, onClose }: PaymentDetailModalProps) {
  const details = [
    { label: "Tên chủ tài khoản", value: nameOfOwner(payment) },
    { label: "Email", value: payment.ownerEmail },
    { label: "Số tiền", value: formatCurrency(payment.amount) },
    { label: "Giá gốc", value: formatCurrency(payment.originalAmount) },
    { label: "Giảm giá", value: formatCurrency(payment.discountAmount) },
    { label: "Voucher", value: payment.voucherCode ?? "-" },
    { label: "Gói", value: payment.planName },
    { label: "Trạng thái", value: describePremiumStatus(payment.status).label },
    { label: "Nhà cung cấp", value: payment.provider },
    { label: "Mã nhà cung cấp", value: payment.providerTransactionId ?? "-" },
    { label: "Ngày tạo", value: formatDateTime(payment.createdAt) },
    { label: "Thanh toán lúc", value: formatDateTime(payment.paidAt) },
    { label: "Hết hạn thanh toán", value: formatDateTime(payment.expiresAt) },
    { label: "Mã chủ tài khoản", value: payment.ownerUserId },
  ]

  return (
    <Modal
      title={payment.paymentReference}
      description="Chi tiết giao dịch"
      onClose={onClose}
      className="w-[min(672px,100%)]"
    >
      <dl className="grid gap-4 md:grid-cols-2">
        {details.map(({ label, value }) => (
          <div key={label} className="rounded-2xl bg-po-surface-muted/45 px-4 py-3 ring-1 ring-po-border/70">
            <dt className="text-[10px] font-extrabold uppercase tracking-[0.11em] text-po-text-subtle">{label}</dt>
            <dd className="mt-1 break-words text-sm font-extrabold text-po-text">{value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  )
}
