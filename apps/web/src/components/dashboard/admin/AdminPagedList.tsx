import { Fragment, type ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import EmptyState from "@/components/ui/EmptyState"
import ErrorState from "@/components/ui/ErrorState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"
import Pagination from "@/components/ui/Pagination"
import type { PagedList } from "@/hooks/usePagedList"
import { cn } from "@/lib/utils"

interface AdminPagedListProps<Item> {
  list: PagedList<Item>
  itemKey: (item: Item) => string
  /** The headings of the table. `className` sets the width of the column. */
  columns: Array<{ label: string; icon?: LucideIcon; className?: string; centered?: boolean }>
  /** How narrow the table may get before it scrolls. */
  tableClassName: string
  /** The `<td>` cells of an item, for wide screens. */
  renderCells: (item: Item) => ReactNode
  /** The same item for small screens. */
  renderCard: (item: Item) => ReactNode
  empty: { icon: LucideIcon; title: string; description: string }
}

export default function AdminPagedList<Item>({
  list,
  itemKey,
  columns,
  tableClassName,
  renderCells,
  renderCard,
  empty,
}: AdminPagedListProps<Item>) {
  const { items, meta, isPending, error, retry, setPage, setPageSize } = list

  return (
    <div className="admin-table-shell">
      {items.length > 0 ? (
        <div className="grid gap-3 p-3 md:hidden">
          {items.map((item) => (
            <Fragment key={itemKey(item)}>{renderCard(item)}</Fragment>
          ))}
        </div>
      ) : null}

      <div className="admin-table-scroll hidden md:block">
        <table className={cn("admin-table", tableClassName)}>
          <thead>
            <tr>
              {columns.map(({ label, icon: Icon, className, centered }) => (
                <th key={label} className={className}>
                  <div className={cn("flex items-center gap-2", centered && "justify-center")}>
                    {Icon ? (
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#F5F7FA] text-po-text-subtle ring-1 ring-[#EAEFF5]">
                        <Icon className="size-4" />
                      </span>
                    ) : null}
                    {label}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={itemKey(item)}>{renderCells(item)}</tr>
            ))}
          </tbody>
        </table>
      </div>

      {items.length > 0 ? null : isPending ? (
        <div className="grid place-items-center py-16">
          <LoadingSpinner />
        </div>
      ) : meta ? (
        <EmptyState {...empty} />
      ) : (
        <ErrorState error={error} onRetry={retry} />
      )}

      <Pagination meta={meta} onPageChange={setPage} onPageSizeChange={setPageSize} />
    </div>
  )
}
