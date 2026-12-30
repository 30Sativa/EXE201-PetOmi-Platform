import { useState } from "react"
import { Check, ChevronLeft, ChevronRight } from "lucide-react"
import { toast } from "sonner"

import ClinicStep from "@/components/dashboard/owner/appointments/ClinicStep"
import ConfirmStep from "@/components/dashboard/owner/appointments/ConfirmStep"
import DetailsStep from "@/components/dashboard/owner/appointments/DetailsStep"
import DoctorStep from "@/components/dashboard/owner/appointments/DoctorStep"
import PetStep from "@/components/dashboard/owner/appointments/PetStep"
import SlotPicker from "@/components/dashboard/owner/appointments/SlotPicker"
import Modal from "@/components/ui/Modal"
import { useAppointmentChanges } from "@/hooks/useOwnerAppointments"
import { getErrorMessage, isOutdated } from "@/lib/apiError"
import { cn } from "@/lib/utils"
import type { AvailableSlotResponse, ClinicDoctorResponse, ClinicSearchResult, PetResponse } from "@/types"

export interface Booking {
  clinic: ClinicSearchResult | null
  pet: PetResponse | null
  doctor: ClinicDoctorResponse | null
  type: string
  notes: string
  date: string
  slot: AvailableSlotResponse | null
}

const EMPTY: Booking = { clinic: null, pet: null, doctor: null, type: "", notes: "", date: "", slot: null }

const STEPS: Array<{ label: string; isDone: (booking: Booking) => boolean }> = [
  { label: "Chọn phòng khám", isDone: ({ clinic }) => clinic !== null },
  { label: "Chọn thú cưng", isDone: ({ pet }) => pet !== null },
  { label: "Chọn bác sĩ", isDone: ({ doctor }) => doctor !== null },
  { label: "Chi tiết", isDone: ({ type }) => type !== "" },
  { label: "Ngày & Giờ", isDone: ({ slot }) => slot !== null },
  { label: "Xác nhận", isDone: () => true },
]
const TIME_STEP = 4
const LAST_STEP = STEPS.length - 1

export default function BookAppointmentModal({ onClose }: { onClose: () => void }) {
  const { book } = useAppointmentChanges()
  const [step, setStep] = useState(0)
  const [clinicSearch, setClinicSearch] = useState("")
  const [booking, setBooking] = useState(EMPTY)
  const { clinic, pet, doctor, type, notes, date, slot } = booking
  const change = (changes: Partial<Booking>) => setBooking((current) => ({ ...current, ...changes }))

  const handleBook = () => {
    if (!clinic || !pet || !doctor || !slot) return

    book.mutate(
      {
        clinicId: clinic.clinicId,
        vetClinicId: doctor.vetClinicId,
        petId: pet.petId,
        appointmentDate: date,
        startTime: slot.startTime,
        appointmentType: type,
        notes: notes.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast.success("Đặt lịch hẹn thành công!")
          onClose()
        },
        onError: (error) => {
          if (!isOutdated(error)) return
          change({ slot: null })
          setStep(TIME_STEP)
        },
      },
    )
  }

  const refusal = book.isError ? getErrorMessage(book.error) : undefined

  return (
    <Modal
      title="Đặt lịch hẹn"
      description="Hoàn tất các bước để đặt lịch khám cho thú cưng."
      onClose={onClose}
      isBusy={book.isPending}
      className="w-[min(560px,100%)]"
    >
      <Progress step={step} />

      <div className="-mx-2 h-[min(52vh,400px)] overflow-y-auto px-2 py-4">
        {step === 0 ? (
          <ClinicStep
            search={clinicSearch}
            onSearch={setClinicSearch}
            chosen={clinic}
            onChoose={(chosen) => {
              if (chosen.clinicId !== clinic?.clinicId) change({ clinic: chosen, doctor: null, slot: null })
            }}
          />
        ) : null}
        {step === 1 ? <PetStep chosen={pet} onChoose={(chosen) => change({ pet: chosen })} /> : null}
        {step === 2 && clinic ? (
          <DoctorStep
            clinicId={clinic.clinicId}
            chosen={doctor}
            onChoose={(chosen) => {
              if (chosen.vetClinicId !== doctor?.vetClinicId) change({ doctor: chosen, slot: null })
            }}
          />
        ) : null}
        {step === 3 ? (
          <DetailsStep
            type={type}
            notes={notes}
            onTypeChange={(chosen) => change({ type: chosen })}
            onNotesChange={(written) => change({ notes: written })}
          />
        ) : null}
        {step === TIME_STEP && clinic && doctor ? (
          <SlotPicker
            search={{ clinicId: clinic.clinicId, vetClinicId: doctor.vetClinicId }}
            date={date}
            slot={slot}
            refusal={refusal}
            onDateChange={(chosen) => change({ date: chosen, slot: null })}
            onSlotChange={(chosen) => change({ slot: chosen })}
          />
        ) : null}
        {step === LAST_STEP ? <ConfirmStep booking={booking} refusal={refusal} /> : null}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-po-border pt-4">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={book.isPending}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-text disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
            Quay lại
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={step === LAST_STEP ? handleBook : () => setStep(step + 1)}
          disabled={book.isPending || !STEPS[step].isDone(booking)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-po-primary px-5 text-sm font-semibold text-white shadow-sm shadow-orange-200/40 transition hover:bg-po-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
        >
          {step === LAST_STEP ? (
            book.isPending ? "Đang đặt lịch..." : "Xác nhận đặt lịch"
          ) : (
            <>
              Tiếp tục
              <ChevronRight className="size-4" />
            </>
          )}
        </button>
      </div>
    </Modal>
  )
}

function Progress({ step }: { step: number }) {
  return (
    <div className="border-b border-po-border pb-3">
      <div className="flex items-center gap-1">
        {STEPS.map(({ label }, index) => (
          <div key={label} className="flex items-center gap-1">
            <div
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[10px] font-bold transition-colors",
                index <= step ? "bg-po-primary text-white" : "bg-po-surface-muted text-po-text-subtle",
                index === step && "ring-2 ring-po-primary/20",
              )}
            >
              {index < step ? <Check className="size-3" /> : index + 1}
            </div>
            {index < LAST_STEP ? (
              <div className={cn("h-px w-4 transition-colors", index < step ? "bg-po-primary" : "bg-po-border")} />
            ) : null}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs font-semibold text-po-primary">{STEPS[step].label}</p>
    </div>
  )
}
