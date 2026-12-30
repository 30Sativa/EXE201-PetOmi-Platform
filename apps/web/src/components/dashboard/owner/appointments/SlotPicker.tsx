import { CalendarCheck } from "lucide-react"

import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import { TextField } from "@/components/ui/fields"
import { useFreeSlots, type SlotSearch } from "@/hooks/useOwnerAppointments"
import { formatDate, formatTime, toDateInputValue, todayDateInput } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AvailableSlotResponse } from "@/types"

const LAST_DAY_OFFSET = 30

function lastDay() {
  const date = new Date()
  date.setDate(date.getDate() + LAST_DAY_OFFSET)
  return toDateInputValue(date)
}

interface SlotPickerProps {
  search: SlotSearch
  date: string
  slot: AvailableSlotResponse | null
  /** Why the API refused the time that was chosen before. */
  refusal?: string
  onDateChange: (date: string) => void
  onSlotChange: (slot: AvailableSlotResponse) => void
}

export default function SlotPicker({ search, date, slot, refusal, onDateChange, onSlotChange }: SlotPickerProps) {
  const freeSlots = useFreeSlots(search, date)

  return (
    <div className="grid gap-5">
      {refusal ? (
        <p role="alert" className="rounded-2xl bg-po-danger-soft px-4 py-3 text-sm font-semibold text-po-danger">
          {refusal}
        </p>
      ) : null}

      <TextField
        label="Chọn ngày"
        type="date"
        min={todayDateInput()}
        max={lastDay()}
        value={date}
        onChange={(event) => onDateChange(event.target.value)}
      />

      {date ? (
        <div className="grid gap-2">
          <p className="text-sm font-semibold text-po-text">
            Chọn giờ - {formatDate(date, { weekday: "long", day: "2-digit", month: "2-digit" })}
          </p>
          <WhenLoaded query={freeSlots}>
            {(slots) =>
              slots.length === 0 ? (
                <p className="py-4 text-center text-sm text-po-text-muted">
                  Không có giờ trống vào ngày này. Vui lòng chọn ngày khác.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((free) => {
                    const isChosen = free.vetClinicId === slot?.vetClinicId && free.startTime === slot.startTime
                    return (
                      <button
                        key={`${free.vetClinicId}-${free.startTime}`}
                        type="button"
                        aria-pressed={isChosen}
                        onClick={() => onSlotChange(free)}
                        className={cn(
                          "flex flex-col items-center rounded-2xl border p-2.5 text-sm font-semibold transition",
                          isChosen
                            ? "border-po-primary bg-po-primary text-white"
                            : "border-po-border bg-white text-po-text hover:border-po-primary/50",
                        )}
                      >
                        <CalendarCheck className="mb-1 size-4" />
                        {formatTime(free.startTime)}
                      </button>
                    )
                  })}
                </div>
              )
            }
          </WhenLoaded>
        </div>
      ) : null}
    </div>
  )
}
