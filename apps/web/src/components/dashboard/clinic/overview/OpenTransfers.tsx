import { CreditCard } from "lucide-react"

import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import QueryState from "@/components/dashboard/clinic/QueryState"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { useTransfers } from "@/hooks/useBillingQueries"
import { transferStatusLabel } from "@/lib/clinicDisplay"
import { formatCompactCurrency } from "@/lib/format"

import PanelLink from "./PanelLink"

export default function OpenTransfers() {
  const transfers = useTransfers({ limit: 5, includeMatched: false, alertAfterMinutes: 30 })

  return (
    <ClinicPanel
      title="Đối soát SePay"
      description="Giao dịch chuyển khoản cần thu ngân kiểm tra."
      action={<PanelLink to="/dashboard/clinic/billing/reconciliation">Đối soát</PanelLink>}
    >
      <QueryState query={transfers} errorTitle="Chưa tải được giao dịch">
        {(items) =>
          items.length === 0 ? (
            <EmptyState icon={CreditCard} title="Không có giao dịch treo" description="Đối soát SePay đang sạch." className="py-8" />
          ) : (
            <div className="grid gap-2">
              {items.map((item) => (
                <div key={item.paymentTransactionId} className="rounded-2xl bg-po-surface-muted/60 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-extrabold text-po-text">{formatCompactCurrency(item.transferAmount)}</p>
                    <StatusBadge variant={item.needsAttention ? "danger" : "warning"} label={transferStatusLabel(item.status)} />
                  </div>
                  <p className="mt-1 truncate text-xs text-po-text-muted">{item.transferContent ?? item.referenceCode ?? "Không có nội dung"}</p>
                </div>
              ))}
            </div>
          )
        }
      </QueryState>
    </ClinicPanel>
  )
}
