import { useState } from "react"
import { ClipboardList } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import LoadOlderAppointments from "@/components/dashboard/owner/appointments/LoadOlderAppointments"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import TabFilter from "@/components/ui/TabFilter"
import { useOwnerAppointments } from "@/hooks/useOwnerAppointments"
import { usePetName } from "@/hooks/usePets"
import { byDateDescending, useVisitHistory, type Visit } from "@/hooks/useVisitHistory"
import { appointmentStatusKey, appointmentTypeLabel } from "@/lib/clinicDisplay"
import { formatDate } from "@/lib/format"
import type { AppointmentListItemResponse } from "@/types"

type Filter = "all" | "completed" | "cancelled"

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "Tất cả" },
  { value: "completed", label: "Đã hoàn thành" },
  { value: "cancelled", label: "Đã hủy" },
]

const COLUMNS = ["Thú cưng", "Nguồn", "Chi tiết lượt khám", "Ngày", "Trạng thái"]

const fromCancelled = (appointment: AppointmentListItemResponse): Visit => ({
  id: appointment.appointmentId,
  petId: appointment.petId,
  source: "Phòng khám",
  title: appointmentTypeLabel(appointment.appointmentType),
  date: appointment.appointmentDate,
  isCancelled: true,
})

export default function OwnerHistoryPage() {
  const history = useVisitHistory()
  const appointments = useOwnerAppointments()
  const [filter, setFilter] = useState<Filter>("all")

  const cancelled = (appointments.data ?? [])
    .filter(({ status }) => appointmentStatusKey(status) === "cancelled")
    .map(fromCancelled)
  const visits = [...(history.data ?? []), ...cancelled]
    .filter(({ isCancelled }) => filter === "all" || isCancelled === (filter === "cancelled"))
    .sort(byDateDescending)

  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <h2 className="text-xl font-extrabold text-po-text">Lịch sử khám</h2>
        <p className="mt-1 text-sm text-po-text-muted">
          Xem lại hồ sơ đã hoàn tất, lượt khám tại phòng khám và lịch hẹn đã hủy.
        </p>
      </div>

      <TabFilter tabs={FILTERS} activeTab={filter} onChange={setFilter} />

      <DashboardSection title={history.data && appointments.data ? `${visits.length} bản ghi` : "Bản ghi"}>
        <WhenLoaded query={history}>
          {() => (
            <WhenLoaded query={appointments}>
              {() => (
                <>
                  {visits.length === 0 ? (
                    <EmptyState
                      icon={ClipboardList}
                      title="Chưa có lịch sử khám"
                      description="Hồ sơ đã hoàn tất và lượt khám tại phòng khám sẽ xuất hiện tại đây."
                    />
                  ) : (
                    <VisitTable visits={visits} />
                  )}
                  {/* Only the cancelled appointments come page by page. */}
                  {filter === "completed" ? null : <LoadOlderAppointments query={appointments} />}
                </>
              )}
            </WhenLoaded>
          )}
        </WhenLoaded>
      </DashboardSection>
    </div>
  )
}

function VisitTable({ visits }: { visits: Visit[] }) {
  const petName = usePetName()

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-po-border text-left">
            {COLUMNS.map((column) => (
              <th key={column} className="pb-3 text-xs font-semibold uppercase tracking-wide text-po-text-subtle">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-po-border">
          {visits.map((visit) => (
            <tr key={visit.id} className="transition hover:bg-po-surface-muted">
              <td className="py-3 font-semibold text-po-text">{petName(visit.petId)}</td>
              <td className="py-3 text-po-text-muted">{visit.source}</td>
              <td className="py-3 text-po-text-muted">
                <p>{visit.title}</p>
                {visit.note ? <p className="mt-1 max-w-xl text-xs text-po-text-subtle">{visit.note}</p> : null}
              </td>
              <td className="py-3 text-po-text-muted">{formatDate(visit.date)}</td>
              <td className="py-3">
                <StatusBadge
                  variant={visit.isCancelled ? "danger" : "success"}
                  label={visit.isCancelled ? "Đã hủy" : "Đã hoàn thành"}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
