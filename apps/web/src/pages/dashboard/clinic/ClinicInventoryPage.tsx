import { useState } from "react"
import { AlertTriangle, Archive, CalendarClock, PackageSearch, Search, TrendingDown, type LucideIcon } from "lucide-react"
import { toast } from "sonner"

import ClinicPageHeader from "@/components/dashboard/clinic/ClinicPageHeader"
import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import AddItemForm from "@/components/dashboard/clinic/inventory/AddItemForm"
import InventoryRow, { type InventoryAction } from "@/components/dashboard/clinic/inventory/InventoryRow"
import StockDialog from "@/components/dashboard/clinic/inventory/StockDialog"
import MetricCard from "@/components/dashboard/MetricCard"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import EmptyState from "@/components/ui/EmptyState"
import ErrorState from "@/components/ui/ErrorState"
import { LoadingCard } from "@/components/ui/LoadingStates"
import TabFilter from "@/components/ui/TabFilter"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic, useInventory } from "@/hooks/useClinicQueries"
import { CLINIC_PERMISSIONS, hasClinicPermission } from "@/lib/clinicPermissions"
import { formatCompactCurrency, formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { deleteInventoryItemApi } from "@/services/clinic.service"

const FILTERS = [
  { value: "all", label: "Tất cả" },
  { value: "low", label: "Sắp hết" },
  { value: "expired", label: "Hết hạn" },
] as const

export default function ClinicInventoryPage() {
  const clinic = useCurrentClinic()
  const canManage = hasClinicPermission(clinic, CLINIC_PERMISSIONS.MANAGE_INVENTORY)
  const inventory = useInventory()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all")
  const [search, setSearch] = useState("")
  const [dialog, setDialog] = useState<{ itemId: string; action: InventoryAction } | null>(null)
  const closeDialog = () => setDialog(null)

  const deletion = useClinicMutation({
    mutationFn: (itemId: string) => deleteInventoryItemApi(clinic.clinicId, itemId),
    failure: "Không thể xóa mặt hàng.",
    onSuccess: () => toast.success("Đã xóa mặt hàng."),
  })

  const items = inventory.data ?? []
  const lowCount = items.filter((item) => item.isLowStock).length
  const expiredCount = items.filter((item) => item.isExpired).length
  const attentionCount = items.filter((item) => item.isLowStock || item.isExpired).length
  const totalValue = items.reduce((sum, item) => sum + item.quantity * (item.unitPrice ?? 0), 0)
  const figure = (value: string | number) => (inventory.data ? String(value) : "-")

  const keyword = search.trim().toLowerCase()
  const visibleItems = items.filter(
    (item) =>
      (filter === "all" || (filter === "low" ? item.isLowStock : item.isExpired)) &&
      `${item.itemName} ${item.unit ?? ""}`.toLowerCase().includes(keyword),
  )
  const dialogItem = items.find((item) => item.itemId === dialog?.itemId)

  return (
    <div className="grid grid-cols-1 gap-4">
      <ClinicPageHeader
        area="Kho phòng khám"
        title="Thuốc, vật tư và hàng bán tại quầy"
        description="Ưu tiên cảnh báo tồn kho và hạn dùng trước khi bán hoặc kê toa."
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:w-[390px]">
          <MetricCard label="Tổng giá trị" value={figure(formatCompactCurrency(totalValue))} fullValue={formatCurrency(totalValue)} icon={Archive} tone="info" />
          <MetricCard label="Cần chú ý" value={figure(attentionCount)} hint={`${figure(lowCount)} sắp hết`} icon={AlertTriangle} tone="warning" />
        </div>
      </ClinicPageHeader>

      <div className="grid gap-4 xl:h-[calc(100dvh-206px)] xl:min-h-[620px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="flex min-h-0 flex-col overflow-hidden rounded-[26px] bg-white/90 ring-1 ring-po-border/80">
          <div className="grid gap-3 border-b border-po-border/80 px-4 py-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-[180px]">
                <h3 className="text-base font-extrabold text-po-text">Danh sách kho</h3>
                <p className="mt-1 text-xs text-po-text-muted">{visibleItems.length} / {items.length} mặt hàng đang hiển thị.</p>
              </div>
              <p className="rounded-full bg-po-surface-muted px-3 py-1 text-xs font-bold text-po-text-muted">{figure(attentionCount)} cần kiểm tra</p>
            </div>
            <div className="flex flex-col gap-2 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between">
              <label className="relative block w-full sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-po-text-subtle" />
                <input
                  type="search"
                  aria-label="Tìm mặt hàng"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Tìm mặt hàng"
                  className="h-10 w-full rounded-full border border-po-border bg-white pl-9 pr-3 text-sm font-medium text-po-text outline-none transition focus:border-po-primary focus:ring-2 focus:ring-po-primary/20"
                />
              </label>
              <TabFilter tabs={[...FILTERS]} activeTab={filter} onChange={setFilter} />
            </div>
          </div>

          <div className="min-h-0 overflow-y-auto p-4">
            {inventory.isPending ? (
              <div className="grid gap-3">
                {Array.from({ length: 5 }, (_, index) => <LoadingCard key={index} />)}
              </div>
            ) : inventory.isLoadingError ? (
              <ErrorState title="Chưa tải được kho" error={inventory.error} onRetry={inventory.refetch} />
            ) : visibleItems.length === 0 ? (
              <EmptyState
                icon={PackageSearch}
                title="Không có mặt hàng"
                description={canManage ? "Thử đổi bộ lọc hoặc thêm mặt hàng mới." : "Thử đổi bộ lọc hoặc từ khóa."}
                className="py-14"
              />
            ) : (
              <div className="grid gap-3">
                {visibleItems.map((item) => (
                  <InventoryRow
                    key={item.itemId}
                    item={item}
                    canManage={canManage}
                    onAction={(action) => setDialog({ itemId: item.itemId, action })}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <aside className="grid min-h-0 content-start gap-4 overflow-y-auto">
          {canManage ? <AddItemForm /> : null}
          <ClinicPanel title="Cảnh báo nhanh" description="Các nhóm cần kiểm tra trước khi bán hoặc kê toa.">
            <div className="grid gap-2">
              <AlertRow icon={TrendingDown} label="Sắp hết hàng" value={figure(lowCount)} className="bg-po-warning-soft text-po-warning" />
              <AlertRow icon={CalendarClock} label="Hết hạn dùng" value={figure(expiredCount)} className="bg-po-danger-soft text-po-danger" />
            </div>
          </ClinicPanel>
        </aside>
      </div>

      {dialogItem && dialog && dialog.action !== "delete" ? (
        <StockDialog key={dialogItem.itemId} item={dialogItem} direction={dialog.action} onClose={closeDialog} />
      ) : null}
      {dialogItem && dialog?.action === "delete" ? (
        <ConfirmDialog
          isOpen
          onClose={closeDialog}
          onConfirm={() => deletion.mutate(dialogItem.itemId, { onSettled: closeDialog })}
          title="Xóa mặt hàng"
          description={`Bạn có chắc muốn xóa ${dialogItem.itemName} khỏi kho? Hành động này có thể ảnh hưởng toa thuốc và hóa đơn mới.`}
          confirmLabel="Xóa mặt hàng"
          variant="danger"
          isLoading={deletion.isPending}
        />
      ) : null}
    </div>
  )
}

function AlertRow({ icon: Icon, label, value, className }: { icon: LucideIcon; label: string; value: string; className: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-po-surface-muted/55 px-3 py-2.5">
      <div className="flex items-center gap-3">
        <span className={cn("grid size-8 place-items-center rounded-xl", className)}>
          <Icon className="size-4" />
        </span>
        <p className="text-xs font-bold text-po-text">{label}</p>
      </div>
      <span className="font-mono text-sm font-extrabold text-po-text">{value}</span>
    </div>
  )
}
