import { useState } from "react"
import { CalendarCheck, Plus } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import BookAppointmentModal from "@/components/dashboard/owner/appointments/BookAppointmentModal"
import CancelAppointmentDialog from "@/components/dashboard/owner/appointments/CancelAppointmentDialog"
import LoadOlderAppointments from "@/components/dashboard/owner/appointments/LoadOlderAppointments"
import OwnerAppointmentCard from "@/components/dashboard/owner/appointments/OwnerAppointmentCard"
import RescheduleModal from "@/components/dashboard/owner/appointments/RescheduleModal"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import TabFilter from "@/components/ui/TabFilter"
import { useOwnerAppointments } from "@/hooks/useOwnerAppointments"
import { usePetName } from "@/hooks/usePets"
import { isUpcoming } from "@/lib/appointments"
import { appointmentStatusKey } from "@/lib/clinicDisplay"
import type { AppointmentListItemResponse } from "@/types"

type Filter = "all" | "upcoming" | "pending" | "confirmed" | "completed" | "cancelled"

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "Tất cả" },
  { value: "upcoming", label: "Sắp tới" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "completed", label: "Hoàn thành" },
  { value: "cancelled", label: "Đã hủy" },
]

const matches = (appointment: AppointmentListItemResponse, filter: Filter) => {
  if (filter === "all") return true
  if (filter === "upcoming") return isUpcoming(appointment)
  return appointmentStatusKey(appointment.status) === filter
}

export default function OwnerAppointmentsPage() {
  const appointments = useOwnerAppointments()
  const petName = usePetName()
  const [filter, setFilter] = useState<Filter>("all")
  const [isBooking, setIsBooking] = useState(false)
  const [cancelling, setCancelling] = useState<AppointmentListItemResponse | null>(null)
  const [rescheduling, setRescheduling] = useState<AppointmentListItemResponse | null>(null)

  const shown = (appointments.data ?? []).filter((appointment) => matches(appointment, filter))

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-po-text">Lịch hẹn</h2>
          <p className="mt-1 text-sm text-po-text-muted">Xem, đặt và quản lý lịch hẹn khám cho thú cưng.</p>
        </div>
        <button
          onClick={() => setIsBooking(true)}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
        >
          <Plus className="size-4" />
          Đặt lịch hẹn
        </button>
      </div>

      <TabFilter tabs={FILTERS} activeTab={filter} onChange={setFilter} />

      <DashboardSection
        title={appointments.data ? `${shown.length}${appointments.hasNextPage ? "+" : ""} lịch hẹn` : "Lịch hẹn"}
        subtitle={filter === "all" ? "Tất cả lịch hẹn" : FILTERS.find(({ value }) => value === filter)?.label}
      >
        <WhenLoaded query={appointments}>
          {(loaded) => (
            <>
              {shown.length === 0 ? (
                <EmptyState
                  icon={CalendarCheck}
                  title="Không có lịch hẹn nào"
                  description={
                    appointments.hasNextPage
                      ? `Không có trong ${loaded.length} lịch hẹn mới nhất. Hãy tải thêm để xem lịch hẹn cũ hơn.`
                      : "Hãy đặt lịch hẹn để chăm sóc thú cưng của bạn."
                  }
                  action={<SmallButton icon={Plus} onClick={() => setIsBooking(true)}>Đặt lịch hẹn</SmallButton>}
                />
              ) : (
                <div className="grid gap-3">
                  {shown.map((appointment) => (
                    <OwnerAppointmentCard
                      key={appointment.appointmentId}
                      appointment={appointment}
                      petName={petName(appointment.petId)}
                      onCancel={() => setCancelling(appointment)}
                      onReschedule={() => setRescheduling(appointment)}
                    />
                  ))}
                </div>
              )}
              <LoadOlderAppointments query={appointments} />
            </>
          )}
        </WhenLoaded>
      </DashboardSection>

      {isBooking ? <BookAppointmentModal onClose={() => setIsBooking(false)} /> : null}
      {cancelling ? (
        <CancelAppointmentDialog
          appointmentId={cancelling.appointmentId}
          petName={petName(cancelling.petId)}
          onClose={() => setCancelling(null)}
        />
      ) : null}
      {rescheduling ? (
        <RescheduleModal
          appointment={rescheduling}
          petName={petName(rescheduling.petId)}
          onClose={() => setRescheduling(null)}
        />
      ) : null}
    </div>
  )
}
