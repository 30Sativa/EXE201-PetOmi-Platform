import { CalendarCheck, Search } from "lucide-react"
import { useState } from "react"

import QueryState from "@/components/dashboard/clinic/QueryState"
import { SelectField, TextField } from "@/components/ui/fields"
import { useInvoiceOfAppointment } from "@/hooks/useBillingQueries"
import { useClinicAppointments } from "@/hooks/useClinicQueries"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { getErrorMessage } from "@/lib/apiError"
import { APPOINTMENT_STATUSES, appointmentStatusLabel, appointmentTypeLabel } from "@/lib/clinicDisplay"
import { formatShortId, formatTime, todayDateInput } from "@/lib/format"

import CheckoutCard from "./CheckoutCard"
import ComposeInvoiceForm from "./ComposeInvoiceForm"
import InvoiceCard from "./InvoiceCard"

interface AppointmentCheckoutProps {
  /** The appointment whose invoice is open. */
  appointmentId: string | null
  onOpen: (appointmentId: string | null) => void
}

export default function AppointmentCheckout({ appointmentId, onOpen }: AppointmentCheckoutProps) {
  const [filters, setFilters] = useState(() => ({ date: todayDateInput(), status: "", search: "" }))
  const [chosenId, setChosenId] = useState("")
  const search = useDebouncedValue(filters.search.trim())
  const appointments = useClinicAppointments({
    status: filters.status || undefined,
    date: filters.date || undefined,
    search: search || undefined,
    page: 1,
    pageSize: 100,
  })
  const items = appointments.data?.items ?? []
  const total = appointments.data?.meta.totalRecords ?? 0

  const changeFilters = (changes: Partial<typeof filters>) => {
    setFilters({ ...filters, ...changes })
    setChosenId("")
  }

  /** Looking for the next appointment leaves the open invoice alone, another day or status does not. */
  const changeDay = (changes: Partial<typeof filters>) => {
    changeFilters(changes)
    onOpen(null)
  }

  return (
    <CheckoutCard icon={Search} title="Hóa đơn lịch hẹn" description="Lập từ dịch vụ và toa thuốc trong buổi khám.">
      <div className="grid gap-3 xl:grid-cols-[170px_190px_minmax(0,1fr)]">
        <TextField label="Ngày hẹn" type="date" value={filters.date} onChange={(event) => changeDay({ date: event.target.value })} />
        <SelectField
          label="Trạng thái"
          value={filters.status}
          onValueChange={(status) => changeDay({ status })}
          placeholder="Tất cả trạng thái"
          options={APPOINTMENT_STATUSES}
        />
        <TextField label="Tìm lịch hẹn" type="search" value={filters.search} onChange={(event) => changeFilters({ search: event.target.value })} />
      </div>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <SelectField
            label="Lịch hẹn cần thu"
            value={chosenId}
            onValueChange={setChosenId}
            disabled={appointments.isPending}
            error={appointments.isLoadingError ? getErrorMessage(appointments.error, "Chưa tải được lịch hẹn.") : undefined}
            placeholder={appointments.isPending ? "Đang tải lịch hẹn..." : items.length === 0 ? "Không tìm thấy lịch phù hợp" : "Chọn lịch hẹn"}
            options={items.map((appointment) => ({
              value: appointment.appointmentId,
              label: `${formatTime(appointment.startTime)} - Pet ${formatShortId(appointment.petId)} - ${appointmentTypeLabel(appointment.appointmentType)} - ${appointmentStatusLabel(appointment.status)}`,
            }))}
          />
          <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-po-text-subtle">
            <CalendarCheck className="size-3" />
            {total > items.length
              ? `Chỉ hiện ${items.length} trong ${total} lịch. Hãy thu hẹp bộ lọc.`
              : "Chọn đúng lịch để lấy dịch vụ và toa thuốc vào hóa đơn."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpen(chosenId)}
          disabled={!chosenId}
          className="mt-6.5 inline-flex h-10 items-center justify-center rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:opacity-60 active:translate-y-0"
        >
          Mở hóa đơn
        </button>
      </div>

      {appointmentId ? <AppointmentInvoice key={appointmentId} appointmentId={appointmentId} /> : null}
    </CheckoutCard>
  )
}

function AppointmentInvoice({ appointmentId }: { appointmentId: string }) {
  const invoiceQuery = useInvoiceOfAppointment(appointmentId)

  return (
    <div className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-po-border/70">
      <QueryState query={invoiceQuery} errorTitle="Chưa tải được hóa đơn">
        {(invoice) =>
          invoice ? (
            <InvoiceCard key={invoice.id} invoice={invoice} />
          ) : (
            <ComposeInvoiceForm appointmentId={appointmentId} notes="Auto-compose từ quầy thu ngân" />
          )
        }
      </QueryState>
    </div>
  )
}
