import type { Booking } from "@/components/dashboard/owner/appointments/BookAppointmentModal"
import { appointmentTypeLabel } from "@/lib/clinicDisplay"
import { formatDate, formatTime } from "@/lib/format"

interface ConfirmStepProps {
  booking: Booking
  refusal?: string
}

export default function ConfirmStep({ booking, refusal }: ConfirmStepProps) {
  const { clinic, pet, doctor, type, date, slot, notes } = booking

  return (
    <div className="grid gap-4">
      <div className="rounded-2xl bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-po-text-subtle">Thông tin đặt lịch</p>
        <div className="grid gap-3 text-sm">
          <InfoRow label="Phòng khám" value={clinic?.clinicName} />
          <InfoRow label="Địa chỉ" value={clinic?.address} />
          <InfoRow label="Thú cưng" value={pet?.name} />
          <InfoRow label="Bác sĩ" value={doctor?.fullName} />
          <InfoRow label="Loại khám" value={appointmentTypeLabel(type)} />
          <InfoRow
            label="Ngày"
            value={formatDate(date, { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}
          />
          <InfoRow label="Giờ" value={`${formatTime(slot?.startTime)} - ${formatTime(slot?.endTime)}`} />
          {notes.trim() ? <InfoRow label="Ghi chú" value={notes} /> : null}
        </div>
      </div>

      {refusal ? (
        <p role="alert" className="rounded-2xl bg-po-danger-soft px-4 py-3 text-sm font-semibold text-po-danger">
          {refusal}
        </p>
      ) : null}

      <div className="rounded-2xl border border-po-warning/30 bg-po-warning-soft px-4 py-3 text-xs font-semibold text-po-warning">
        Lịch hẹn sẽ ở trạng thái "Chờ xác nhận". Phòng khám sẽ xác nhận trước giờ khám.
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-po-text-muted">{label}</span>
      <span className="text-right font-semibold text-po-text">{value || "-"}</span>
    </div>
  )
}
