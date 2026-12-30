import ChoiceCard from "@/components/dashboard/owner/appointments/ChoiceCard"
import SpeciesIcon from "@/components/dashboard/owner/SpeciesIcon"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import { usePets } from "@/hooks/usePets"
import { petSpeciesLabel } from "@/lib/clinicDisplay"
import type { PetResponse } from "@/types"

interface PetStepProps {
  chosen: PetResponse | null
  onChoose: (pet: PetResponse) => void
}

export default function PetStep({ chosen, onChoose }: PetStepProps) {
  const pets = usePets()

  return (
    <WhenLoaded query={pets}>
      {(all) =>
        all.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-po-text-muted">Bạn chưa có thú cưng nào.</p>
            <p className="mt-1 text-xs text-po-text-subtle">Hãy thêm thú cưng trước khi đặt lịch.</p>
          </div>
        ) : (
          <div className="grid gap-2">
            {all.map((pet) => (
              <ChoiceCard
                key={pet.petId}
                title={pet.name}
                subtitle={[petSpeciesLabel(pet.species), pet.breed].filter(Boolean).join(" · ")}
                imageUrl={pet.avatarUrl}
                icon={<SpeciesIcon species={pet.species} className="size-4" />}
                isChosen={pet.petId === chosen?.petId}
                onChoose={() => onChoose(pet)}
              />
            ))}
          </div>
        )
      }
    </WhenLoaded>
  )
}
