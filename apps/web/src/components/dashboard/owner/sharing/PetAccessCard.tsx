import { useState } from "react"
import { Plus, UserPlus } from "lucide-react"

import PetAccessList from "@/components/dashboard/owner/sharing/PetAccessList"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import SpeciesIcon from "@/components/dashboard/owner/SpeciesIcon"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import { usePetAccess } from "@/hooks/usePets"
import { cn } from "@/lib/utils"
import type { PetResponse } from "@/types"

interface PetAccessCardProps {
  pet: PetResponse
  onInvite: () => void
}

export default function PetAccessCard({ pet, onInvite }: PetAccessCardProps) {
  const access = usePetAccess(pet.petId)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="overflow-hidden rounded-2xl border border-po-border bg-white transition">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-po-surface-muted"
      >
        <span className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-po-primary-soft text-po-primary">
            <SpeciesIcon species={pet.species} className="size-5" />
          </span>
          <span>
            <span className="block font-bold text-po-text">{pet.name}</span>
            {access.data ? (
              <span className="block text-xs text-po-text-muted">
                {`${access.data.filter(({ isExpired }) => !isExpired).length} người được chia sẻ`}
              </span>
            ) : null}
          </span>
        </span>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-po-border px-3 text-xs font-semibold text-po-text-muted">
          <Plus className={cn("size-3 transition", isOpen && "rotate-45")} />
          Chia sẻ
        </span>
      </button>

      {isOpen ? (
        <div className="border-t border-po-border bg-po-surface-muted px-4 py-3">
          <WhenLoaded query={access}>
            {(accessList) =>
              accessList.length === 0 ? (
                <div className="grid justify-items-center gap-2 py-3">
                  <p className="text-sm text-po-text-muted">Chưa có ai được chia sẻ quyền truy cập.</p>
                  <SmallButton icon={UserPlus} onClick={onInvite}>Mời người dùng</SmallButton>
                </div>
              ) : (
                <>
                  <PetAccessList petId={pet.petId} accessList={accessList} />
                  <button
                    type="button"
                    onClick={onInvite}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-po-border py-2 text-xs font-semibold text-po-text-muted transition hover:border-po-primary hover:text-po-primary"
                  >
                    <Plus className="size-3" />
                    Thêm người dùng
                  </button>
                </>
              )
            }
          </WhenLoaded>
        </div>
      ) : null}
    </div>
  )
}
