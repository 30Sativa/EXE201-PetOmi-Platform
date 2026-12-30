import { ImageIcon, Trash2 } from "lucide-react"

import StatusBadge from "@/components/ui/StatusBadge"
import { formatCompactCurrency, formatCurrency, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { InventoryItemResponse } from "@/types"

export type InventoryAction = "stock-in" | "stock-out" | "delete"

interface InventoryRowProps {
  item: InventoryItemResponse
  canManage: boolean
  onAction: (action: InventoryAction) => void
}

export default function InventoryRow({ item, canManage, onAction }: InventoryRowProps) {
  const stockPercent = Math.min(100, Math.round((item.quantity / Math.max(1, item.lowStockThreshold)) * 100))

  return (
    <article className="grid gap-4 rounded-[22px] bg-po-surface-muted/45 p-3 ring-1 ring-po-border/70 transition hover:bg-white hover:shadow-sm hover:shadow-orange-100/70 lg:grid-cols-[minmax(0,1.4fr)_minmax(180px,0.8fr)_auto] lg:items-center">
      <div className="flex min-w-0 items-center gap-3">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.itemName} className="size-14 rounded-2xl border border-po-border object-cover" />
        ) : (
          <span className="grid size-14 place-items-center rounded-2xl bg-white text-po-text-subtle ring-1 ring-po-border/70">
            <ImageIcon className="size-5" />
          </span>
        )}
        <div className="min-w-0">
          <h4 className="truncate text-sm font-extrabold text-po-text">{item.itemName}</h4>
          <p className="mt-1 text-xs font-medium text-po-text-muted">
            {item.unit ?? "Không có đơn vị"} ·{" "}
            {item.unitPrice === null ? "Chưa có giá" : <span title={formatCurrency(item.unitPrice)}>{formatCompactCurrency(item.unitPrice)}</span>}
          </p>
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold text-po-text-muted">Tồn kho</p>
          <p className="text-sm font-extrabold text-po-text">
            {item.quantity} <span className="text-xs font-semibold text-po-text-subtle">/ {item.lowStockThreshold}</span>
          </p>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white ring-1 ring-po-border/60">
          <div
            className={cn("h-full rounded-full", item.isExpired ? "bg-po-danger" : item.isLowStock ? "bg-po-warning" : "bg-po-success")}
            style={{ width: `${stockPercent}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {item.isLowStock ? <StatusBadge variant="warning" label="Sắp hết" /> : null}
          {item.isExpired ? <StatusBadge variant="danger" label="Hết hạn" /> : null}
          {!item.isLowStock && !item.isExpired ? <StatusBadge variant="success" label="Ổn" /> : null}
          <span className="text-xs font-semibold text-po-text-subtle">HSD {formatDate(item.expiryDate)}</span>
        </div>
      </div>

      {canManage ? (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button type="button" onClick={() => onAction("stock-in")} className="inline-flex h-9 items-center rounded-full bg-po-success-soft px-4 text-xs font-bold text-po-success transition hover:bg-po-success hover:text-white active:translate-y-px">
            Nhập
          </button>
          <button type="button" onClick={() => onAction("stock-out")} className="inline-flex h-9 items-center rounded-full bg-po-warning-soft px-4 text-xs font-bold text-po-warning transition hover:bg-po-warning hover:text-white active:translate-y-px">
            Xuất
          </button>
          <button
            type="button"
            onClick={() => onAction("delete")}
            className="inline-flex size-9 items-center justify-center rounded-full bg-po-danger-soft text-po-danger transition hover:bg-po-danger hover:text-white active:translate-y-px"
            aria-label={`Xóa ${item.itemName}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      ) : null}
    </article>
  )
}
