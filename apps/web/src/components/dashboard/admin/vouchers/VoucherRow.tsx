import type { ComponentProps } from "react"
import { Edit3, Power, Trash2, type LucideIcon } from "lucide-react"

import StatusBadge from "@/components/ui/StatusBadge"
import { formatCurrency, formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ChatSubscriptionVoucherResponse } from "@/types"

/** The columns of the list; the heading of the page uses them too. */
export const VOUCHER_COLUMNS = "lg:grid-cols-[minmax(180px,1.3fr)_120px_120px_minmax(180px,1fr)_100px_120px]"

interface VoucherRowProps {
  voucher: ChatSubscriptionVoucherResponse
  isToggling: boolean
  onEdit: () => void
  onToggle: () => void
  onDelete: () => void
}

export default function VoucherRow({ voucher, isToggling, onEdit, onToggle, onDelete }: VoucherRowProps) {
  const badge = (
    <StatusBadge
      label={voucher.isActive ? "Đang bật" : "Đã tắt"}
      variant={voucher.isActive ? "success" : "default"}
    />
  )

  return (
    <article className={cn("grid gap-3 border-b border-po-border/60 px-4 py-4 last:border-b-0 lg:items-center lg:gap-4 lg:px-5", VOUCHER_COLUMNS)}>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-extrabold text-po-primary">{voucher.code}</p>
          <span className="lg:hidden">{badge}</span>
        </div>
        <p className="mt-1 truncate text-sm font-bold text-po-text">{voucher.name}</p>
        {voucher.description ? <p className="mt-1 truncate text-xs text-po-text-muted">{voucher.description}</p> : null}
      </div>
      <Info
        label="Mức giảm"
        value={voucher.discountType === "Percent" ? `${voucher.discountValue}%` : formatCurrency(voucher.discountValue)}
      />
      <Info label="Lượt dùng" value={`${voucher.usedCount}/${voucher.usageLimit ?? "∞"}`} />
      <div className="text-xs font-semibold leading-5 text-po-text-muted">
        <p>
          <span className="lg:hidden">Bắt đầu: </span>
          {voucher.startsAt ? formatDateTime(voucher.startsAt) : "Có hiệu lực ngay"}
        </p>
        <p>
          <span className="lg:hidden">Kết thúc: </span>
          {voucher.expiresAt ? formatDateTime(voucher.expiresAt) : "Không giới hạn"}
        </p>
      </div>
      <div className="hidden lg:block">{badge}</div>
      <div className="flex items-center gap-2 lg:justify-end">
        <IconButton icon={Edit3} label="Sửa voucher" onClick={onEdit} />
        <IconButton
          icon={Power}
          label={voucher.isActive ? "Tắt voucher" : "Bật voucher"}
          onClick={onToggle}
          disabled={isToggling}
        />
        <IconButton icon={Trash2} label="Xóa voucher" onClick={onDelete} className="hover:border-red-200 hover:text-red-600" />
      </div>
    </article>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-po-text-subtle lg:hidden">{label}</p>
      <p className="mt-1 text-sm font-extrabold text-po-text lg:mt-0">{value}</p>
    </div>
  )
}

function IconButton({ icon: Icon, label, className, ...button }: ComponentProps<"button"> & {
  icon: LucideIcon
  label: string
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(
        "grid size-9 place-items-center rounded-full border border-po-border bg-white text-po-text-muted transition hover:border-orange-200 hover:text-po-primary disabled:opacity-40",
        className,
      )}
      {...button}
    >
      <Icon className="size-4" />
    </button>
  )
}
