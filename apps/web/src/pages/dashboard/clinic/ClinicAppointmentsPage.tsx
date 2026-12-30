import { useState } from "react"
import { AlertTriangle, CalendarCheck, Clock, Stethoscope, UserPlus } from "lucide-react"

import AppointmentActionDialog, { type AppointmentAction } from "@/components/dashboard/clinic/appointments/AppointmentActionDialog"
import AppointmentCard from "@/components/dashboard/clinic/appointments/AppointmentCard"
import AppointmentFilters, { type AppointmentFilterValues } from "@/components/dashboard/clinic/appointments/AppointmentFilters"
import EmergencyDialog from "@/components/dashboard/clinic/appointments/EmergencyDialog"
import WalkInDialog from "@/components/dashboard/clinic/appointments/WalkInDialog"
import ClinicPageHeader from "@/components/dashboard/clinic/ClinicPageHeader"
import MetricCard from "@/components/dashboard/MetricCard"
import EmptyState from "@/components/ui/EmptyState"
import ErrorState from "@/components/ui/ErrorState"
import Pagination from "@/components/ui/Pagination"
import { useAppointmentCount, useClinicAppointments } from "@/hooks/useClinicQueries"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { formatDate, todayDateInput } from "@/lib/format"

const PAGE_SIZE = 50

type OpenDialog =
  | { name: "walk-in" }
  | { name: "emergency" }
  | { name: "action"; appointmentId: string; action: AppointmentAction }

export default function ClinicAppointmentsPage() {
  const [filters, setFilters] = useState<AppointmentFilterValues>({ status: "", date: "", search: "" })
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

  const search = useDebouncedValue(filters.search.trim())
  const appointments = useClinicAppointments({
    status: filters.status || undefined,
    date: filters.date || undefined,
    search: search || undefined,
    page,
    pageSize: PAGE_SIZE,
  })
  const counts = {
    today: useAppointmentCount({ date: todayDateInput() }),
    pending: useAppointmentCount({ status: "Pending" }),
    checkedIn: useAppointmentCount({ status: "CheckedIn" }),
  }

  const items = appointments.data?.items ?? []
  const meta = appointments.data?.meta
  // The last appointment of the last page can leave the list, for example when it is confirmed.
  if (meta && meta.totalPages > 0 && page > meta.totalPages) setPage(meta.totalPages)

  return (
    <div className="grid grid-cols-1 gap-4">
      <ClinicPageHeader
        area="Lịch phòng khám"
        title="Quản lý lịch hẹn"
        description="Xác nhận, check-in, tiếp nhận walk-in và mở phiếu khám trong cùng một hàng đợi."
      >
        <div className="grid gap-2 sm:grid-cols-4 lg:w-[640px]">
          <MetricCard label="Theo bộ lọc" value={String(meta?.totalRecords ?? "-")} icon={CalendarCheck} tone="info" />
          <MetricCard label="Hôm nay" value={String(counts.today ?? "-")} icon={Clock} tone="info" />
          <MetricCard label="Chờ xác nhận" value={String(counts.pending ?? "-")} icon={Clock} tone="warning" />
          <MetricCard label="Đã check-in" value={String(counts.checkedIn ?? "-")} icon={Stethoscope} tone="success" />
        </div>
      </ClinicPageHeader>

      <section className="overflow-hidden rounded-[26px] bg-white/90 ring-1 ring-po-border/80">
        <div className="grid gap-3 border-b border-po-border/80 px-4 py-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-po-text">Hàng đợi lịch hẹn</h3>
              <p className="mt-1 text-xs text-po-text-muted">{filters.date ? `Ngày ${formatDate(filters.date)}` : "Tất cả ngày"}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDialog({ name: "walk-in" })}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-po-primary-hover active:translate-y-0"
              >
                <UserPlus className="size-4" />
                Khách vãng lai
              </button>
              <button
                type="button"
                onClick={() => setDialog({ name: "emergency" })}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-po-danger px-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-po-danger/90 active:translate-y-0"
              >
                <AlertTriangle className="size-4" />
                Cấp cứu
              </button>
            </div>
          </div>

          <AppointmentFilters
            filters={filters}
            onChange={(next) => {
              setFilters(next)
              setPage(1)
            }}
          />
        </div>

        <div className="max-h-[calc(100dvh-330px)] min-h-[360px] overflow-y-auto p-4">
          {appointments.isPending ? (
            <AppointmentSkeleton />
          ) : appointments.isLoadingError ? (
            <ErrorState title="Chưa tải được lịch hẹn" error={appointments.error} onRetry={appointments.refetch} />
          ) : items.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="Không có lịch hẹn" description="Thử đổi bộ lọc hoặc tạo lịch walk-in cho khách tại quầy." className="py-14" />
          ) : (
            <div className="grid gap-3">
              {items.map((appointment) => (
                <AppointmentCard
                  key={appointment.appointmentId}
                  appointment={appointment}
                  onAction={(action) => setDialog({ name: "action", appointmentId: appointment.appointmentId, action })}
                />
              ))}
            </div>
          )}
        </div>
        <Pagination meta={meta} onPageChange={setPage} />
      </section>

      {dialog?.name === "action" ? (
        <AppointmentActionDialog appointmentId={dialog.appointmentId} action={dialog.action} onClose={closeDialog} />
      ) : null}
      {dialog?.name === "walk-in" ? <WalkInDialog onClose={closeDialog} /> : null}
      {dialog?.name === "emergency" ? <EmergencyDialog onClose={closeDialog} /> : null}
    </div>
  )
}

function AppointmentSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3" role="status" aria-label="Đang tải">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="grid gap-4 rounded-[22px] bg-po-surface-muted/45 p-3 ring-1 ring-po-border/70 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="flex gap-3">
            <div className="size-12 animate-pulse rounded-2xl bg-white" />
            <div className="grid flex-1 gap-2">
              <div className="h-4 w-40 animate-pulse rounded-full bg-white" />
              <div className="h-3 w-28 animate-pulse rounded-full bg-white" />
              <div className="h-7 w-64 animate-pulse rounded-full bg-white" />
            </div>
          </div>
          <div className="h-8 w-56 animate-pulse rounded-full bg-white lg:justify-self-end" />
        </div>
      ))}
    </div>
  )
}
