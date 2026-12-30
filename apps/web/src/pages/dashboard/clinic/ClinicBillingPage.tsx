import { useState } from "react"
import { Activity, Banknote, QrCode, ReceiptText, RotateCcw, type LucideIcon } from "lucide-react"

import AppointmentCheckout from "@/components/dashboard/clinic/billing/AppointmentCheckout"
import BillingQueue from "@/components/dashboard/clinic/billing/BillingQueue"
import QrPaymentHistory from "@/components/dashboard/clinic/billing/QrPaymentHistory"
import RetailSale from "@/components/dashboard/clinic/billing/RetailSale"
import RevenueByDay from "@/components/dashboard/clinic/billing/RevenueByDay"
import ClinicPageHeader from "@/components/dashboard/clinic/ClinicPageHeader"
import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import MetricCard from "@/components/dashboard/MetricCard"
import ErrorState from "@/components/ui/ErrorState"
import { TextField } from "@/components/ui/fields"
import { useBillingSummary } from "@/hooks/useBillingQueries"
import { formatCurrency, todayDateInput, toDateInputValue } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { BillingAgingBucketResponse, InvoiceAgingItemResponse } from "@/types"

const sixDaysAgo = () => toDateInputValue(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000))

export default function ClinicBillingPage() {
  const summaryQuery = useBillingSummary()
  const [workspace, setWorkspace] = useState<"checkout" | "monitor">("checkout")
  const [fromDate, setFromDate] = useState(sixDaysAgo)
  const [toDate, setToDate] = useState(todayDateInput)
  const [appointmentId, setAppointmentId] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const summary = summaryQuery.data

  const openInvoice = (invoice: InvoiceAgingItemResponse) => {
    if (invoice.appointmentId) setAppointmentId(invoice.appointmentId)
    else setOrderId(invoice.orderId)
    setWorkspace("checkout")
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <ClinicPageHeader
        area="Quầy thu ngân"
        title="Thu tiền, tạo hóa đơn và xử lý công nợ"
        description="Tập trung thao tác hằng ngày, theo dõi hóa đơn và xử lý công nợ trong cùng một luồng."
      >
        <div className="flex flex-wrap items-end gap-3 lg:justify-end">
          <div className="inline-flex h-11 rounded-full bg-po-surface-muted p-1 ring-1 ring-po-border/80">
            <WorkspaceButton isActive={workspace === "checkout"} icon={ReceiptText} label="Thu tiền" onClick={() => setWorkspace("checkout")} />
            <WorkspaceButton isActive={workspace === "monitor"} icon={Activity} label="Theo dõi" onClick={() => setWorkspace("monitor")} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <TextField label="Từ ngày" type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
            <TextField label="Đến ngày" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
          </div>
        </div>
      </ClinicPageHeader>

      {summaryQuery.isLoadingError ? (
        <ErrorState title="Chưa tải được số liệu thu ngân" error={summaryQuery.error} onRetry={summaryQuery.refetch} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Doanh thu hôm nay" value={summary ? formatCurrency(summary.todayPaidRevenue) : "-"} icon={Banknote} tone="success" className="bg-white p-4" />
          <MetricCard label="Hóa đơn chưa thu" value={String(summary?.unpaidInvoiceCount ?? "-")} hint={summary && formatCurrency(summary.totalUnpaidAmount)} icon={ReceiptText} tone="warning" className="bg-white p-4" />
          <MetricCard label="Cần đối soát" value={String(summary?.pendingReconciliationCount ?? "-")} icon={QrCode} tone="info" className="bg-white p-4" />
          <MetricCard label="Chờ hoàn tiền" value={String(summary?.pendingManualRefundCount ?? "-")} icon={RotateCcw} tone="danger" className="bg-white p-4" />
        </div>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Hidden, not removed: whoever looks at the figures comes back to the same cart. */}
        <ClinicPanel title="Thu tiền" description="Tìm hóa đơn theo lịch hẹn hoặc tạo hóa đơn bán lẻ." className={workspace === "checkout" ? undefined : "hidden"}>
          <div className="grid gap-4">
            <AppointmentCheckout appointmentId={appointmentId} onOpen={setAppointmentId} />
            <RetailSale orderId={orderId} onOpen={setOrderId} />
          </div>
        </ClinicPanel>
        {workspace === "monitor" ? <RevenueByDay fromDate={fromDate} toDate={toDate} /> : null}

        <aside className="grid gap-4">
          {workspace === "monitor" ? (
            <>
              <section className="rounded-[26px] bg-white/90 p-4 ring-1 ring-po-border/80">
                <h3 className="text-base font-extrabold text-po-text">Tuổi nợ</h3>
                <div className="mt-3 grid gap-2">
                  <AgingRow label="0-7 ngày" bucket={summary?.aging0To7Days} />
                  <AgingRow label="8-30 ngày" bucket={summary?.aging8To30Days} />
                  <AgingRow label="31+ ngày" bucket={summary?.aging31PlusDays} />
                </div>
              </section>
              <QrPaymentHistory />
            </>
          ) : null}
          <BillingQueue onOpenInvoice={openInvoice} />
        </aside>
      </div>
    </div>
  )
}

function WorkspaceButton({ isActive, icon: Icon, label, onClick }: {
  isActive: boolean
  icon: LucideIcon
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-2 rounded-full px-3.5 text-xs font-bold transition",
        isActive ? "bg-po-primary text-white shadow-sm shadow-orange-200" : "text-po-text-muted hover:bg-white hover:text-po-text",
      )}
    >
      <Icon className="size-4" />
      {label}
    </button>
  )
}

function AgingRow({ label, bucket }: { label: string; bucket?: BillingAgingBucketResponse }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-po-border bg-white px-4 py-2.5">
      <div>
        <p className="text-xs font-bold text-po-text">{label}</p>
        <p className="text-xs text-po-text-muted">{bucket?.count ?? "-"} hóa đơn</p>
      </div>
      <p className="text-sm font-extrabold text-po-text">{bucket ? formatCurrency(bucket.amount) : "-"}</p>
    </div>
  )
}
