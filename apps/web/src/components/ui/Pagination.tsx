import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import type { ComponentType } from "react"

import type { PaginationMeta } from "@/types"

interface PaginationProps {
  meta?: PaginationMeta
  onPageChange: (page: number) => void
  /** Leave it out for a list with a fixed page size. */
  onPageSizeChange?: (pageSize: number) => void
}

const PAGE_SIZES = [10, 20, 50]

export default function Pagination({ meta, onPageChange, onPageSizeChange }: PaginationProps) {
  if (!meta || meta.totalRecords <= Math.min(meta.pageSize, PAGE_SIZES[0])) return null

  const { pageNumber, pageSize, totalPages, totalRecords } = meta
  const first = (pageNumber - 1) * pageSize + 1
  const last = Math.min(pageNumber * pageSize, totalRecords)

  return (
    <div className="flex flex-col gap-4 border-t border-po-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
      {onPageSizeChange ? (
        <label className="flex items-center gap-2 text-sm font-medium text-po-text-muted">
          Hiển thị
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-9 rounded-xl border border-po-border bg-white px-3 text-sm font-semibold text-po-text outline-none transition focus:border-po-primary/40"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
          kết quả mỗi trang
        </label>
      ) : null}

      <p className="text-sm font-medium text-po-text-muted">
        {first} - {last} của {totalRecords} kết quả
      </p>

      <div className="flex items-center gap-2 self-end lg:self-auto">
        <PageButton label="Trang đầu" icon={ChevronsLeft} disabled={pageNumber <= 1} onClick={() => onPageChange(1)} />
        <PageButton label="Trang trước" icon={ChevronLeft} disabled={pageNumber <= 1} onClick={() => onPageChange(pageNumber - 1)} />
        <span aria-current="page" className="px-2 text-sm font-bold text-po-text tabular-nums">
          {pageNumber} / {totalPages}
        </span>
        <PageButton label="Trang sau" icon={ChevronRight} disabled={pageNumber >= totalPages} onClick={() => onPageChange(pageNumber + 1)} />
        <PageButton label="Trang cuối" icon={ChevronsRight} disabled={pageNumber >= totalPages} onClick={() => onPageChange(totalPages)} />
      </div>
    </div>
  )
}

function PageButton({ label, icon: Icon, disabled, onClick }: {
  label: string
  icon: ComponentType<{ className?: string }>
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-9 items-center justify-center rounded-xl bg-white text-po-text-muted ring-1 ring-po-border transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon className="size-4" />
    </button>
  )
}
