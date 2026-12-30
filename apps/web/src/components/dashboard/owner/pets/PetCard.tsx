import { PencilLine, Trash2 } from "lucide-react"

import Avatar from "@/components/ui/Avatar"
import { petSpeciesLabel } from "@/lib/clinicDisplay"
import { formatPetAge } from "@/lib/format"
import { petGenderLabel } from "@/lib/petDisplay"
import type { PetResponse } from "@/types"

interface PetCardProps {
  pet: PetResponse
  onOpen: () => void
  onEdit: () => void
  /** Leave it out for a pet that somebody else shared. */
  onDelete?: () => void
}

export default function PetCard({ pet, onOpen, onEdit, onDelete }: PetCardProps) {
  const age = formatPetAge(pet.dateOfBirth)
  const species = petSpeciesLabel(pet.species)

  return (
    <article className="group overflow-hidden rounded-[26px] bg-white shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-orange-200/25">
      <div
        className="relative h-32 cursor-pointer bg-po-surface-muted"
        onClick={onOpen}
      >
        <div className="absolute inset-0 overflow-hidden">
          {pet.avatarUrl ? (
            <>
              <img
                src={pet.avatarUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-55 blur-sm"
              />
              <img
                src={pet.avatarUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover opacity-75"
              />
            </>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,_rgba(245,158,11,0.26),_transparent_32%),linear-gradient(135deg,_#fff7ed,_#fff1e6)]" />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,_rgba(255,247,237,0.02),_rgba(255,247,237,0.72))]" />
        </div>

        <div className="absolute right-3 top-3 flex gap-1.5 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onEdit()
            }}
            className="grid size-9 place-items-center rounded-full bg-white/92 text-po-text shadow-sm ring-1 ring-po-border/80 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
            aria-label={`Sửa ${pet.name}`}
          >
            <PencilLine className="size-4" />
          </button>
          {onDelete ? (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
              className="grid size-9 place-items-center rounded-full bg-white/92 text-po-danger shadow-sm ring-1 ring-po-danger/15 backdrop-blur transition hover:-translate-y-0.5 hover:bg-po-danger-soft"
              aria-label={`Xóa ${pet.name}`}
            >
              <Trash2 className="size-4" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onOpen}
          className="absolute bottom-0 left-4 z-10 translate-y-1/2 rounded-full text-left"
          aria-label={`Mở hồ sơ ${pet.name}`}
        >
          <Avatar
            src={pet.avatarUrl}
            alt={pet.name}
            size="xl"
            className="size-20 border-4 border-white bg-white shadow-lg shadow-orange-200/30 ring-1 ring-po-border/80"
          />
        </button>
      </div>

      <div className="cursor-pointer px-4 pb-4 pt-12" onClick={onOpen}>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold leading-tight text-po-text">{pet.name}</p>
          <p className="mt-1 truncate text-sm text-po-text-muted">
            {species}
            {pet.breed ? ` · ${pet.breed}` : ""}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-po-primary-soft/80 px-3 py-1 text-xs font-semibold text-po-primary">
            {species}
          </span>
          {pet.gender && (
            <span className="rounded-full bg-po-surface-muted px-3 py-1 text-xs font-medium text-po-text-muted">
              {petGenderLabel(pet.gender)}
            </span>
          )}
          {age && (
            <span className="rounded-full bg-po-surface-muted px-3 py-1 text-xs font-medium text-po-text-muted">
              {age}
            </span>
          )}
          {pet.isBirthDateEstimated && (
            <span className="rounded-full bg-po-warning-soft px-3 py-1 text-xs font-medium text-po-warning">
              Tuổi ước lượng
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
