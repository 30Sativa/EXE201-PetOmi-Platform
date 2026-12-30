import { useEffect, type ReactNode } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { AlertTriangle, CheckCircle2, Clock, Loader2, RefreshCw, Tag, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import Modal from "@/components/ui/Modal"
import { useNow } from "@/hooks/useNow"
import { isPaid, useCreatePremiumPayment, usePremiumPayment } from "@/hooks/usePremium"
import { getErrorMessage } from "@/lib/apiError"
import { formatCurrency, formatDateTime, parseDate } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { cn } from "@/lib/utils"
import type { ChatSubscriptionPaymentResponse } from "@/types"

interface PaymentModalProps {
  /** As it was created; the dialog follows it from there. */
  payment: ChatSubscriptionPaymentResponse
  onRenewed: (payment: ChatSubscriptionPaymentResponse) => void
  onChangeVoucher: () => void
  onClose: () => void
}

/** The QR code, until the transfer has arrived or the code has expired. */
export default function PaymentModal({ payment: created, onRenewed, onChangeVoucher, onClose }: PaymentModalProps) {
  const queryClient = useQueryClient()
  const { data: payment, isFetching, refetch } = usePremiumPayment(created)
  const renew = useCreatePremiumPayment()

  const remaining = (parseDate(payment.expiresAt)?.getTime() ?? 0) - useNow()
  const hasPaid = isPaid(payment)
  const isOpen = payment.status.toLowerCase() === "pending" && remaining > 0

  useEffect(() => {
    if (!hasPaid) return
    toast.success("Đã bật Premium cho tài khoản của bạn! 🎉", { id: "premium-paid" })
    void queryClient.invalidateQueries({ queryKey: queryKeys.premium.status })
    void queryClient.invalidateQueries({ queryKey: queryKeys.premium.promotions })
  }, [hasPaid, queryClient])

  const handleCheck = async () => {
    const { error } = await refetch()
    if (error) toast.error(getErrorMessage(error, "Chưa kiểm tra được thanh toán. Vui lòng thử lại."))
  }

  const handleRenew = () =>
    renew.mutate(payment.voucherCode, {
      onSuccess: onRenewed,
      onError: (error) =>
        toast.error(getErrorMessage(error, "Không tạo được mã thanh toán Premium. Vui lòng thử lại sau.")),
    })

  return (
    <Modal
      title="Premium cho cả tài khoản"
      description="Thanh toán Premium · SePay"
      onClose={onClose}
      isBusy={renew.isPending}
      className="w-[min(440px,100%)]"
    >
      {hasPaid ? (
        <Paid onClose={onClose} />
      ) : (
        <div className="grid gap-4">
          {isOpen ? (
            <>
              <QrCode payment={payment} />
              <Deadline remaining={remaining} expiresAt={payment.expiresAt} />
              <WideButton icon={RefreshCw} isBusy={isFetching} onClick={() => void handleCheck()}>
                Kiểm tra thanh toán
              </WideButton>
              <WideButton icon={Tag} onClick={onChangeVoucher}>
                Đổi mã giảm giá
              </WideButton>
            </>
          ) : (
            <>
              <Expired />
              <WideButton icon={RefreshCw} isMain isBusy={renew.isPending} onClick={handleRenew}>
                {renew.isPending ? "Đang tạo mã QR mới" : "Tạo mã QR mới"}
              </WideButton>
              <WideButton icon={Tag} isDisabled={renew.isPending} onClick={onChangeVoucher}>
                Dùng mã giảm giá khác
              </WideButton>
            </>
          )}
        </div>
      )}
    </Modal>
  )
}

function Paid({ onClose }: { onClose: () => void }) {
  return (
    <div className="grid place-items-center gap-3 py-6 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-po-success-soft text-po-success">
        <CheckCircle2 className="size-7" />
      </span>
      <p className="text-base font-bold text-po-text">Thanh toán thành công</p>
      <p className="text-sm text-po-text-muted">Tất cả thú cưng của bạn đã được dùng Premium.</p>
      <button
        type="button"
        onClick={onClose}
        className="mt-2 inline-flex h-10 items-center rounded-full bg-po-primary px-6 text-sm font-bold text-white transition hover:bg-po-primary-hover"
      >
        Hoàn tất
      </button>
    </div>
  )
}

function Expired() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-po-danger/25 bg-po-danger-soft px-4 py-4 text-po-danger">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/75">
        <AlertTriangle className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.08em]">QR đã hết hạn</p>
        <p className="mt-1 text-sm text-po-text-muted">
          Mã chuyển khoản cũ không còn sử dụng được. Hãy tạo mã QR mới để tiếp tục thanh toán.
        </p>
      </div>
    </div>
  )
}

function QrCode({ payment }: { payment: ChatSubscriptionPaymentResponse }) {
  const discount = payment.discountAmount ?? 0
  const discountLabel = payment.discountLabel ?? (payment.voucherCode ? `Voucher ${payment.voucherCode}` : "Ưu đãi")

  return (
    <>
      <p className="text-center text-sm text-po-text-muted">
        Quét mã QR bằng app ngân hàng để thanh toán. Trạng thái sẽ tự cập nhật sau vài giây.
      </p>
      <img
        src={payment.qrCodeUrl}
        alt="Mã QR thanh toán SePay"
        className="mx-auto aspect-square w-56 rounded-2xl bg-white object-contain p-2 ring-1 ring-po-border"
      />
      <div className="grid gap-2 rounded-2xl bg-po-surface-muted/70 p-3 text-sm">
        {discount > 0 ? (
          <>
            <Detail label="Giá gốc" value={formatCurrency(payment.originalAmount ?? payment.amount)} />
            <Detail label={discountLabel} value={`-${formatCurrency(discount)}`} className="text-po-primary" />
          </>
        ) : null}
        <Detail label="Số tiền" value={formatCurrency(payment.amount)} className="text-po-primary" />
        <Detail label="Nội dung CK" value={payment.paymentReference} className="font-mono text-xs" />
      </div>
    </>
  )
}

function Detail({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="shrink-0 font-medium text-po-text-muted">{label}</span>
      <span className={cn("min-w-0 truncate text-right font-bold text-po-text", className)}>{value}</span>
    </div>
  )
}

function countdown(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / 1000)
  const twoDigits = (value: number) => String(value).padStart(2, "0")
  const hours = Math.floor(seconds / 3600)
  const minutes = twoDigits(Math.floor((seconds % 3600) / 60))

  return hours > 0 ? `${hours} giờ ${minutes} phút` : `${minutes}:${twoDigits(seconds % 60)}`
}

function Deadline({ remaining, expiresAt }: { remaining: number; expiresAt: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-po-warning/30 bg-po-warning-soft px-4 py-3 text-po-warning">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/75">
        <Clock className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.08em]">QR còn hiệu lực</p>
        <p className="text-xl font-extrabold leading-tight">{countdown(remaining)}</p>
        <p className="mt-0.5 truncate text-xs text-po-text-muted">Mốc hết hạn: {formatDateTime(expiresAt)}</p>
      </div>
    </div>
  )
}

interface WideButtonProps {
  icon: LucideIcon
  isMain?: boolean
  isBusy?: boolean
  isDisabled?: boolean
  onClick: () => void
  children: ReactNode
}

function WideButton({ icon: Icon, isMain = false, isBusy = false, isDisabled = false, onClick, children }: WideButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isBusy || isDisabled}
      className={cn(
        "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-bold transition disabled:opacity-60",
        isMain
          ? "bg-po-primary text-white hover:bg-po-primary-hover"
          : "border border-po-border bg-white text-po-text hover:bg-po-surface-muted",
      )}
    >
      {isBusy ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
      {children}
    </button>
  )
}
