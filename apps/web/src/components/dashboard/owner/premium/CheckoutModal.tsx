import { useState, type FormEvent } from "react"
import { AlertTriangle, CreditCard, Loader2, Tag } from "lucide-react"

import Modal from "@/components/ui/Modal"
import { useCreatePremiumPayment } from "@/hooks/usePremium"
import { getErrorMessage } from "@/lib/apiError"
import { formatCurrency } from "@/lib/format"
import type { ChatSubscriptionPaymentResponse } from "@/types"

interface CheckoutModalProps {
  priceMonthly: number
  onCreated: (payment: ChatSubscriptionPaymentResponse) => void
  onClose: () => void
}

/** Before the QR code: what it costs, and a voucher. */
export default function CheckoutModal({ priceMonthly, onCreated, onClose }: CheckoutModalProps) {
  const [voucherCode, setVoucherCode] = useState("")
  const create = useCreatePremiumPayment()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    create.mutate(voucherCode.trim(), { onSuccess: onCreated })
  }

  const submitLabel = voucherCode.trim() ? "Áp dụng mã và tạo QR" : "Tạo mã QR thanh toán"

  return (
    <Modal title="Xác nhận gói Premium" onClose={onClose} isBusy={create.isPending} className="w-[min(440px,100%)]">
      <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-po-surface-muted/70 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-po-primary-soft text-po-primary">
              <CreditCard className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="font-bold text-po-text">Premium cho cả tài khoản</p>
              <p className="text-xs text-po-text-muted">Mức sử dụng mở rộng cho cả tài khoản</p>
            </div>
          </div>
          <p className="shrink-0 text-lg font-extrabold text-po-text">{formatCurrency(priceMonthly)}</p>
        </div>

        <div>
          <label htmlFor="premium-voucher-code" className="flex items-center gap-2 text-sm font-bold text-po-text">
            <Tag className="size-4 text-po-primary" />
            Mã giảm giá <span className="font-medium text-po-text-muted">(nếu có)</span>
          </label>
          <input
            id="premium-voucher-code"
            value={voucherCode}
            onChange={(event) => setVoucherCode(event.target.value.toUpperCase())}
            maxLength={40}
            autoComplete="off"
            placeholder="Ví dụ: PETOMI50"
            className="mt-2 h-11 w-full rounded-xl border border-po-border bg-white px-3 text-sm font-bold uppercase text-po-text outline-none transition focus:border-po-primary focus:ring-2 focus:ring-po-primary/15"
          />
          <p className="mt-2 text-xs leading-5 text-po-text-muted">
            Mã được kiểm tra trước khi tạo QR. Nếu hợp lệ, QR sẽ tự dùng số tiền đã giảm.
          </p>
        </div>

        {create.error ? (
          <div
            role="alert"
            className="flex gap-3 rounded-2xl border border-po-danger/25 bg-po-danger-soft px-4 py-3 text-sm text-po-danger"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p className="font-semibold leading-5">
              {getErrorMessage(create.error, "Không thể tạo mã thanh toán Premium. Vui lòng thử lại.")}
            </p>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={create.isPending}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-po-primary px-4 text-sm font-bold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
        >
          {create.isPending ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
          {create.isPending ? "Đang tạo mã thanh toán" : submitLabel}
        </button>
      </form>
    </Modal>
  )
}
