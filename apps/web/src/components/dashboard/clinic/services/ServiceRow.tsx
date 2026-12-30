import { Trash2 } from "lucide-react"

import StatusBadge from "@/components/ui/StatusBadge"
import { formatCompactCurrency, formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ClinicServiceResponse } from "@/types"

interface ServiceRowProps {
  service: ClinicServiceResponse
  isEditing: boolean
  onEdit: () => void
  onDelete: () => void
}

export default function ServiceRow({ service, isEditing, onEdit, onDelete }: ServiceRowProps) {
  return (
    <article
      className={cn(
        "grid gap-4 rounded-[22px] p-3 ring-1 transition lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center",
        isEditing
          ? "bg-po-primary-soft/55 ring-po-primary/30"
          : "bg-po-surface-muted/45 ring-po-border/70 hover:bg-white hover:shadow-sm hover:shadow-orange-100/70",
      )}
    >
      <div className="min-w-0">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h4 className="truncate text-sm font-extrabold text-po-text">{service.serviceName}</h4>
          <StatusBadge variant={service.isActive ? "success" : "default"} label={service.isActive ? "Đang hoạt động" : "Đã ẩn"} />
        </div>
        <p className="mt-1 line-clamp-2 text-xs font-medium text-po-text-muted">{service.description || "Không có mô tả"}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-po-text-muted ring-1 ring-po-border/70">{service.durationMins} phút</span>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-po-primary ring-1 ring-po-border/70" title={formatCurrency(service.price)}>
            {formatCompactCurrency(service.price)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 lg:justify-end">
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-9 items-center rounded-full bg-po-primary-soft px-4 text-xs font-bold text-po-primary transition hover:bg-po-primary hover:text-white active:translate-y-px"
        >
          Sửa
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-po-danger-soft px-4 text-xs font-bold text-po-danger transition hover:bg-po-danger hover:text-white active:translate-y-px"
        >
          <Trash2 className="size-3.5" />
          Xóa
        </button>
      </div>
    </article>
  )
}
