import { AlertTriangle, ClipboardList, ReceiptText } from "lucide-react"
import { useState } from "react"

import ClinicPageHeader from "@/components/dashboard/clinic/ClinicPageHeader"
import QueryState from "@/components/dashboard/clinic/QueryState"
import DismissTransferDialog from "@/components/dashboard/clinic/reconciliation/DismissTransferDialog"
import MatchTransferDialog from "@/components/dashboard/clinic/reconciliation/MatchTransferDialog"
import TransferRow from "@/components/dashboard/clinic/reconciliation/TransferRow"
import MetricCard from "@/components/dashboard/MetricCard"
import EmptyState from "@/components/ui/EmptyState"
import { TextField } from "@/components/ui/fields"
import TabFilter from "@/components/ui/TabFilter"
import { ALERT_AFTER_MINUTES, useTransfers } from "@/hooks/useBillingQueries"
import { isOpenTransfer } from "@/lib/clinicDisplay"
import { formatCompactCurrency, formatCurrency } from "@/lib/format"
import { parseWholeNumber } from "@/lib/parseInput"

const MAX_ALERT_MINUTES = 24 * 60

export default function ClinicReconciliationPage() {
  const [filter, setFilter] = useState<"pending" | "all">("pending")
  const [alertText, setAlertText] = useState(String(ALERT_AFTER_MINUTES))
  const [dialog, setDialog] = useState<{ transferId: string; action: "match" | "dismiss" } | null>(null)
  const closeDialog = () => setDialog(null)

  const typedMinutes = parseWholeNumber(alertText)
  const isAlertValid = typedMinutes !== null && typedMinutes >= 1 && typedMinutes <= MAX_ALERT_MINUTES
  const transfers = useTransfers({
    limit: 50,
    includeMatched: filter === "all",
    alertAfterMinutes: isAlertValid ? typedMinutes : ALERT_AFTER_MINUTES,
  })

  const items = transfers.data ?? []
  const openCount = items.filter(isOpenTransfer).length
  const total = items.reduce((sum, item) => sum + item.transferAmount, 0)
  const figure = (value: string | number) => (transfers.data ? String(value) : "-")
  // Somebody else may have handled the transfer while the dialog was open.
  const dialogTransfer = items.find((item) => item.paymentTransactionId === dialog?.transferId && isOpenTransfer(item))

  return (
    <div className="grid grid-cols-1 gap-4">
      <ClinicPageHeader
        area="Đối soát SePay"
        title="Đối soát giao dịch"
        description="Kiểm tra chuyển khoản, khớp hóa đơn hoặc bỏ qua giao dịch không hợp lệ."
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:w-[430px]">
          <MetricCard label="Tổng tiền xem" value={figure(formatCompactCurrency(total))} fullValue={formatCurrency(total)} icon={ReceiptText} tone="info" />
          <MetricCard label="Cần chú ý" value={figure(items.filter((item) => item.needsAttention).length)} icon={AlertTriangle} tone="danger" />
        </div>
      </ClinicPageHeader>

      <section className="overflow-hidden rounded-[26px] bg-white/90 ring-1 ring-po-border/80">
        <div className="grid gap-3 border-b border-po-border/80 px-4 py-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-po-text">Danh sách giao dịch</h3>
              <p className="mt-1 text-xs text-po-text-muted">{figure(items.length)} giao dịch · {figure(openCount)} chưa xử lý.</p>
            </div>
            <TextField
              label="Cảnh báo sau (phút)"
              className="w-40"
              inputMode="numeric"
              value={alertText}
              error={isAlertValid ? undefined : `Từ 1 đến ${MAX_ALERT_MINUTES} phút.`}
              onChange={(event) => setAlertText(event.target.value)}
            />
          </div>
          <TabFilter
            tabs={[
              { value: "pending", label: "Đang chờ" },
              { value: "all", label: "Tất cả" },
            ]}
            activeTab={filter}
            onChange={setFilter}
          />
        </div>

        <div className="max-h-[calc(100dvh-330px)] min-h-[400px] overflow-y-auto p-4">
          <QueryState query={transfers} errorTitle="Chưa tải được giao dịch">
            {(loaded) =>
              loaded.length === 0 ? (
                <EmptyState icon={ClipboardList} title="Không có giao dịch cần xử lý" description="Các giao dịch SePay mới sẽ xuất hiện tại đây." className="py-14" />
              ) : (
                <div className="grid gap-3">
                  {loaded.map((transfer) => (
                    <TransferRow
                      key={transfer.paymentTransactionId}
                      transfer={transfer}
                      onMatch={() => setDialog({ transferId: transfer.paymentTransactionId, action: "match" })}
                      onDismiss={() => setDialog({ transferId: transfer.paymentTransactionId, action: "dismiss" })}
                    />
                  ))}
                </div>
              )
            }
          </QueryState>
        </div>
      </section>

      {dialogTransfer && dialog?.action === "match" ? <MatchTransferDialog transfer={dialogTransfer} onClose={closeDialog} /> : null}
      {dialogTransfer && dialog?.action === "dismiss" ? <DismissTransferDialog transfer={dialogTransfer} onClose={closeDialog} /> : null}
    </div>
  )
}
