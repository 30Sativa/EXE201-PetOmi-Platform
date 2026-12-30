import Avatar from "@/components/ui/Avatar"
import type { PetOverviewMutation } from "@/hooks/usePetOverview"
import { appointmentStatusLabel, petSpeciesLabel } from "@/lib/clinicDisplay"
import { formatDate } from "@/lib/format"
import type { ClinicPetSearchItemResponse } from "@/types"

interface PetMatchesProps {
  pets: ClinicPetSearchItemResponse[]
  overview: PetOverviewMutation
}

export default function PetMatches({ pets, overview }: PetMatchesProps) {
  return (
    <div className="grid gap-3">
      {pets.map((pet) => (
        <div key={pet.petId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-po-border bg-po-surface-muted px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar src={pet.avatarUrl} fallback={pet.petName.slice(0, 2).toUpperCase()} size="sm" alt={pet.petName} />
            <div className="min-w-0">
              <p className="truncate font-bold text-po-text">{pet.petName}</p>
              <p className="truncate text-xs text-po-text-muted">
                {[pet.publicPetCode, petSpeciesLabel(pet.species), pet.breed, pet.ownerFullName ?? pet.ownerEmail].filter(Boolean).join(" · ")}
              </p>
              {pet.lastAppointmentDate ? (
                <p className="mt-1 text-xs text-po-text-subtle">
                  Lịch hẹn gần nhất: {formatDate(pet.lastAppointmentDate)}
                  {pet.lastAppointmentStatus ? ` · ${appointmentStatusLabel(pet.lastAppointmentStatus)}` : ""}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={() => overview.mutate({ petId: pet.petId })}
            disabled={overview.isPending}
            className="inline-flex h-9 items-center gap-2 rounded-full bg-po-primary px-4 text-xs font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
          >
            Mở tổng quan
          </button>
        </div>
      ))}
    </div>
  )
}
