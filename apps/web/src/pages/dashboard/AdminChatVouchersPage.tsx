import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { BadgePercent, CalendarClock, Plus, Power, Search, TicketPercent } from "lucide-react"

import QueryContent from "@/components/dashboard/admin/QueryContent"
import VoucherModal from "@/components/dashboard/admin/vouchers/VoucherModal"
import VoucherRow, { VOUCHER_COLUMNS } from "@/components/dashboard/admin/vouchers/VoucherRow"
import MetricCard from "@/components/dashboard/MetricCard"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import EmptyState from "@/components/ui/EmptyState"
import Pagination from "@/components/ui/Pagination"
import SelectMenu from "@/components/ui/SelectMenu"
import { useDeleteVoucher, useToggleVoucher } from "@/hooks/useVoucherActions"
import { formatNumber } from "@/lib/format"
import { paginate } from "@/lib/paginate"
import { queryKeys } from "@/lib/queryKeys"
import { cn } from "@/lib/utils"
import { getAdminChatSubscriptionVouchersApi } from "@/services/chat-subscription.service"
import type { ChatSubscriptionVoucherResponse } from "@/types"

type VoucherFilter = "all" | "active" | "inactive"

const FILTERS: Array<{ value: VoucherFilter; label: string }> = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "active", label: "Đang bật" },
  { value: "inactive", label: "Đã tắt" },
]

/** The API gives no more than this in one answer. */
const MAX_VOUCHERS = 200

export default function AdminChatVouchersPage() {
  const vouchers = useQuery({
    queryKey: queryKeys.admin.chatVouchers,
    queryFn: () => getAdminChatSubscriptionVouchersApi(MAX_VOUCHERS),
    refetchOnMount: "always",
  })
  const [isCreating, setIsCreating] = useState(false)
  const [editing, setEditing] = useState<ChatSubscriptionVoucherResponse | null>(null)
  const [deleting, setDeleting] = useState<ChatSubscriptionVoucherResponse | null>(null)
  const deleteVoucher = useDeleteVoucher()

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <section className="flex flex-col gap-4 rounded-[26px] bg-[#14372f] p-5 text-white shadow-lg shadow-emerald-950/10 ring-1 ring-[#14372f] md:flex-row md:items-center md:justify-between md:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-[#ffad78] ring-1 ring-white/10">
            <TicketPercent className="size-5" />
          </span>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-emerald-50/65">AI Premium</p>
            <h2 className="mt-1 text-2xl font-extrabold">Quản lý voucher</h2>
            <p className="mt-1 text-sm font-medium text-emerald-50/65">
              Tạo và kiểm soát mã ưu đãi độc lập với nghiệp vụ đăng ký.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-extrabold text-white transition hover:bg-po-primary-hover"
        >
          <Plus className="size-4" />
          Tạo voucher
        </button>
      </section>

      <QueryContent query={vouchers}>
        {(items) => <VoucherList vouchers={items} onEdit={setEditing} onDelete={setDeleting} />}
      </QueryContent>

      {isCreating ? <VoucherModal onClose={() => setIsCreating(false)} /> : null}
      {editing ? <VoucherModal voucher={editing} onClose={() => setEditing(null)} /> : null}
      {deleting ? (
        <ConfirmDialog
          isOpen
          title={`Xóa voucher ${deleting.code}?`}
          description="Voucher đã có giao dịch chỉ có thể tắt."
          confirmLabel="Xóa"
          variant="danger"
          isLoading={deleteVoucher.isPending}
          onClose={() => setDeleting(null)}
          onConfirm={() => deleteVoucher.mutate(deleting.voucherId, { onSettled: () => setDeleting(null) })}
        />
      ) : null}
    </div>
  )
}

interface VoucherListProps {
  vouchers: ChatSubscriptionVoucherResponse[]
  onEdit: (voucher: ChatSubscriptionVoucherResponse) => void
  onDelete: (voucher: ChatSubscriptionVoucherResponse) => void
}

function VoucherList({ vouchers, onEdit, onDelete }: VoucherListProps) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<VoucherFilter>("all")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const toggleVoucher = useToggleVoucher()

  const searchedText = search.trim().toLowerCase()
  const matches = vouchers
    .filter((voucher) => filter === "all" || voucher.isActive === (filter === "active"))
    .filter((voucher) => [voucher.code, voucher.name].some((text) => text.toLowerCase().includes(searchedText)))
    .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
  const { items, meta } = paginate(matches, page, pageSize)

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={TicketPercent} tone="info" label="Tổng voucher" value={formatNumber(vouchers.length)} className="bg-white" />
        <MetricCard
          icon={Power}
          tone="success"
          label="Đang bật"
          value={formatNumber(vouchers.filter((voucher) => voucher.isActive).length)}
          className="bg-white"
        />
        <MetricCard
          icon={BadgePercent}
          tone="info"
          label="Lượt đã dùng"
          value={formatNumber(vouchers.reduce((sum, voucher) => sum + voucher.usedCount, 0))}
          className="bg-white"
        />
        <MetricCard
          icon={CalendarClock}
          tone="info"
          label="Không giới hạn"
          value={formatNumber(vouchers.filter((voucher) => !voucher.expiresAt).length)}
          className="bg-white"
        />
      </div>

      <section className="overflow-hidden rounded-[26px] bg-white shadow-sm shadow-orange-200/15 ring-1 ring-po-border/80">
        <div className="flex flex-col gap-3 border-b border-po-border/70 p-4 md:flex-row md:items-center md:justify-between md:p-5">
          <div>
            <h3 className="text-lg font-extrabold text-po-text">Danh sách voucher</h3>
            <p className="mt-1 text-xs font-semibold text-po-text-muted">{matches.length} mã phù hợp bộ lọc</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex h-11 min-w-0 items-center gap-2 rounded-2xl border border-po-border bg-po-surface-muted/30 px-3 sm:w-64">
              <Search className="size-4 shrink-0 text-po-text-subtle" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
                aria-label="Tìm voucher"
                placeholder="Tìm mã hoặc tên..."
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-po-text outline-none placeholder:text-po-text-subtle"
              />
            </label>
            <SelectMenu
              ariaLabel="Lọc trạng thái voucher"
              value={filter}
              options={FILTERS}
              onChange={(nextFilter) => {
                setFilter(nextFilter)
                setPage(1)
              }}
              className="sm:w-48"
              triggerClassName="rounded-2xl font-bold"
            />
          </div>
        </div>

        {items.length > 0 ? (
          <>
            <div className={cn("hidden gap-4 bg-po-surface-muted/45 px-5 py-3 text-[10px] font-extrabold uppercase tracking-[0.1em] text-po-text-subtle lg:grid", VOUCHER_COLUMNS)}>
              <span>Voucher</span>
              <span>Mức giảm</span>
              <span>Lượt dùng</span>
              <span>Thời gian</span>
              <span>Trạng thái</span>
              <span className="text-right">Thao tác</span>
            </div>
            {items.map((voucher) => (
              <VoucherRow
                key={voucher.voucherId}
                voucher={voucher}
                isToggling={toggleVoucher.isPending}
                onEdit={() => onEdit(voucher)}
                onToggle={() => toggleVoucher.mutate({ voucherId: voucher.voucherId, isActive: !voucher.isActive })}
                onDelete={() => onDelete(voucher)}
              />
            ))}
          </>
        ) : (
          <EmptyState
            icon={TicketPercent}
            title="Không có voucher phù hợp"
            description="Thử đổi từ khóa hoặc trạng thái lọc."
          />
        )}

        <Pagination
          meta={meta}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      </section>
    </>
  )
}
