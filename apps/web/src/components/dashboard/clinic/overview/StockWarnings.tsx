import { PackageSearch } from "lucide-react"

import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import QueryState from "@/components/dashboard/clinic/QueryState"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import type { useLowStock } from "@/hooks/useClinicQueries"

import PanelLink from "./PanelLink"

const SHOWN_ITEMS = 4

export default function StockWarnings({ lowStock }: { lowStock: ReturnType<typeof useLowStock> }) {
  return (
    <ClinicPanel
      title="Cảnh báo kho"
      description={`${lowStock.data?.length ?? "-"} mặt hàng cần kiểm tra.`}
      action={<PanelLink to="/dashboard/clinic/inventory">Mở kho</PanelLink>}
    >
      <QueryState query={lowStock} errorTitle="Chưa tải được cảnh báo kho">
        {(items) =>
          items.length === 0 ? (
            <EmptyState icon={PackageSearch} title="Kho ổn định" description="Chưa có mặt hàng sắp hết." className="py-8" />
          ) : (
            <div className="grid gap-2">
              {items.slice(0, SHOWN_ITEMS).map((item) => (
                <div key={item.itemId} className="rounded-2xl bg-po-surface-muted/60 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-bold text-po-text">{item.itemName}</p>
                    <StatusBadge variant={item.isExpired ? "danger" : "warning"} label={item.isExpired ? "Hết hạn" : "Sắp hết"} />
                  </div>
                  <p className="mt-1 text-xs text-po-text-muted">Còn {item.quantity} {item.unit ?? "đơn vị"} · Ngưỡng {item.lowStockThreshold}</p>
                </div>
              ))}
            </div>
          )
        }
      </QueryState>
    </ClinicPanel>
  )
}
