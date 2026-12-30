import type { ReactNode } from "react"
import { Activity, ArrowLeft, Share2, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"

import SpeciesIcon from "@/components/dashboard/owner/SpeciesIcon"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import { usePetHealthProfile } from "@/hooks/usePets"
import { petSpeciesLabel } from "@/lib/clinicDisplay"
import { formatPetAge } from "@/lib/format"
import { neuteredLabel, petGenderLabel } from "@/lib/petDisplay"
import { cn } from "@/lib/utils"
import type { PetResponse } from "@/types"

interface PetHeaderProps {
  pet: PetResponse
  /** Sharing and deleting are refused to somebody the pet was shared with. */
  isOwner: boolean
  onShare: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function PetHeader({ pet, isOwner, onShare, onEdit, onDelete }: PetHeaderProps) {
  const { data: health } = usePetHealthProfile(pet.petId)
  const age = formatPetAge(pet.dateOfBirth)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/dashboard/owner/pets"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-po-border bg-white px-4 text-sm font-semibold text-po-text-muted transition hover:border-po-border-strong hover:text-po-text"
        >
          <ArrowLeft className="size-4" />
          Quay lại
        </Link>
        <div className="flex flex-wrap gap-2">
          {isOwner ? (
            <HeaderButton onClick={onShare} className="border border-po-primary/30 bg-white text-po-primary hover:bg-po-primary/10">
              <Share2 className="size-4" />
              Chia sẻ sức khỏe
            </HeaderButton>
          ) : null}
          <HeaderButton onClick={onEdit} className="bg-po-primary text-white hover:bg-po-primary-hover">
            <Activity className="size-4" />
            Chỉnh sửa
          </HeaderButton>
          {isOwner ? (
            <HeaderButton onClick={onDelete} className="border border-po-danger/30 bg-white text-po-danger hover:bg-po-danger/10">
              <Trash2 className="size-4" />
              Xóa
            </HeaderButton>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-[24px] border border-po-border bg-white p-5">
        <Avatar src={pet.avatarUrl} alt={pet.name} size="xl" />
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-extrabold text-po-text">{pet.name}</h2>
            <SpeciesIcon species={pet.species} className="size-6 text-po-primary" />
          </div>
          <p className="mt-0.5 text-sm text-po-text-muted">
            {petSpeciesLabel(pet.species)}
            {pet.breed ? ` · ${pet.breed}` : ""}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {pet.gender ? <StatusBadge label={petGenderLabel(pet.gender)} /> : null}
            {age ? <StatusBadge label={age} /> : null}
            {pet.isBirthDateEstimated ? <StatusBadge variant="warning" label="Tuổi ước lượng" /> : null}
            {health?.isNeutered ? <StatusBadge variant="success" label={neuteredLabel(health.isNeutered)} /> : null}
            {health?.color ? <StatusBadge label={health.color} /> : null}
          </div>
        </div>
      </div>
    </>
  )
}

function HeaderButton({ onClick, className, children }: { onClick: () => void; className: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn("inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition", className)}
    >
      {children}
    </button>
  )
}
