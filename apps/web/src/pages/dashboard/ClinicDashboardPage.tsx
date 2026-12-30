import { AlertTriangle, CalendarClock, CreditCard, PackageSearch, Receipt, UserRoundCog, WalletCards } from "lucide-react"

import ClinicGate from "@/components/dashboard/clinic/ClinicGate"
import DebtBuckets from "@/components/dashboard/clinic/overview/DebtBuckets"
import OpenTransfers from "@/components/dashboard/clinic/overview/OpenTransfers"
import StockWarnings from "@/components/dashboard/clinic/overview/StockWarnings"
import TodayAppointments from "@/components/dashboard/clinic/overview/TodayAppointments"
import MetricCard from "@/components/dashboard/MetricCard"
import StatusBadge from "@/components/ui/StatusBadge"
import { useBillingSummary } from "@/hooks/useBillingQueries"
import { useAppointmentCount, useClinicAppointments, useCurrentClinic, useLowStock } from "@/hooks/useClinicQueries"
import { clinicStatusLabel, staffRoleDescription, staffRoleLabel } from "@/lib/clinicDisplay"
import { CLINIC_PERMISSIONS, hasClinicPermission } from "@/lib/clinicPermissions"
import { formatCompactCurrency, formatCurrency, todayDateInput } from "@/lib/format"
import { cn } from "@/lib/utils"

const metricClass = "min-h-[86px] bg-white p-4 shadow-sm ring-po-border/80"

/** A figure that is not there yet, or could not be loaded, is not zero. */
const figure = (value: number | undefined) => value?.toString() ?? "-"
const money = (value: number | undefined) => ({
  value: value === undefined ? "-" : formatCompactCurrency(value),
  fullValue: value === undefined ? undefined : formatCurrency(value),
})

export default function ClinicDashboardPage() {
  return (
    <ClinicGate>
      <ClinicOverview />
    </ClinicGate>
  )
}

function ClinicOverview() {
  const clinic = useCurrentClinic()
  const canViewAppointments = hasClinicPermission(clinic, CLINIC_PERMISSIONS.VIEW_APPOINTMENTS)
  const canViewBilling = hasClinicPermission(clinic, CLINIC_PERMISSIONS.VIEW_INVOICE)
  const canViewInventory = hasClinicPermission(clinic, CLINIC_PERMISSIONS.VIEW_INVENTORY)
  const canReconcile = hasClinicPermission(clinic, CLINIC_PERMISSIONS.RECONCILE_PAYMENT)

  const today = todayDateInput()
  const summaryQuery = useBillingSummary({ enabled: canViewBilling })
  const lowStock = useLowStock({ enabled: canViewInventory })
  const appointments = useClinicAppointments({ date: today, page: 1, pageSize: 8 }, { enabled: canViewAppointments })
  const visitCount = useAppointmentCount({ status: "Completed", date: today })
  const summary = summaryQuery.data

  return (
    <div className="grid grid-cols-1 gap-4">
      <section className="overflow-hidden rounded-[26px] bg-white/90 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80">
        <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-po-text-subtle">Tổng quan phòng khám</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold leading-tight text-po-text">{clinic.clinicName}</h2>
              <StatusBadge
                variant={clinic.status === "Approved" ? "success" : clinic.status === "Rejected" ? "danger" : "warning"}
                label={clinicStatusLabel(clinic.status)}
              />
            </div>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-po-text-muted">
              Theo dõi lịch trong ngày, dòng tiền, công nợ, đối soát SePay và cảnh báo kho theo đúng quyền của vai trò hiện tại.
            </p>
            <div className="mt-3 flex max-w-3xl items-start gap-2 rounded-2xl bg-po-surface-muted/70 p-3 ring-1 ring-po-border/70">
              <UserRoundCog className="mt-0.5 size-4 shrink-0 text-po-primary" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-po-text">{staffRoleLabel(clinic.clinicRoleName)}</p>
                <p className="mt-1 text-xs leading-5 text-po-text-muted">{staffRoleDescription(clinic.clinicRoleName)}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:w-[430px]">
            {canViewBilling ? (
              <>
                <MetricCard label="Doanh thu hôm nay" {...money(summary?.todayPaidRevenue)} icon={WalletCards} tone="success" className={metricClass} />
                <MetricCard
                  label="Cần xử lý"
                  value={figure(summary && summary.pendingReconciliationCount + summary.pendingManualRefundCount)}
                  icon={AlertTriangle}
                  tone="warning"
                  className={metricClass}
                />
              </>
            ) : (
              <MetricCard label="Lịch hôm nay" value={figure(appointments.data?.meta.totalRecords)} icon={CalendarClock} tone="info" className={metricClass} />
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Lượt khám hôm nay" value={figure(visitCount)} icon={CalendarClock} tone="info" className={metricClass} />
        {canViewBilling ? (
          <MetricCard
            label="Hóa đơn chưa thu"
            value={figure(summary?.unpaidInvoiceCount)}
            hint={money(summary?.totalUnpaidAmount).value}
            icon={Receipt}
            tone="warning"
            className={metricClass}
          />
        ) : null}
        {canReconcile ? (
          <MetricCard label="Đối soát" value={figure(summary?.pendingReconciliationCount)} icon={CreditCard} tone="danger" className={metricClass} />
        ) : null}
        {canViewInventory ? (
          <MetricCard label="Kho cần xem" value={figure(lowStock.data?.length)} icon={PackageSearch} tone="info" className={metricClass} />
        ) : null}
      </div>

      <div
        className={cn(
          "grid gap-4 xl:h-[calc(100dvh-340px)] xl:min-h-[620px]",
          canViewInventory || canReconcile ? "xl:grid-cols-[minmax(0,1fr)_360px]" : "",
        )}
      >
        {canViewAppointments ? (
          <TodayAppointments appointments={appointments} canExamine={hasClinicPermission(clinic, CLINIC_PERMISSIONS.WRITE_MEDICAL_RECORD)} />
        ) : null}
        {canViewInventory || canReconcile ? (
          <aside className="grid min-h-0 auto-rows-fr gap-4">
            {canViewInventory ? <StockWarnings lowStock={lowStock} /> : null}
            {canReconcile ? <OpenTransfers /> : null}
          </aside>
        ) : null}
      </div>

      {canViewBilling ? <DebtBuckets summary={summaryQuery} /> : null}
    </div>
  )
}
