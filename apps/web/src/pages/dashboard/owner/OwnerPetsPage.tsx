import { useState } from "react"
import { PawPrint, Plus, Search } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"

import DashboardSection from "@/components/dashboard/DashboardSection"
import DeletePetDialog from "@/components/dashboard/owner/pets/DeletePetDialog"
import PetCard from "@/components/dashboard/owner/pets/PetCard"
import PetModal from "@/components/dashboard/owner/pets/PetModal"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import { useAuth } from "@/contexts/AuthContext"
import { usePets } from "@/hooks/usePets"
import { petSpeciesLabel } from "@/lib/clinicDisplay"
import { cn } from "@/lib/utils"
import type { PetResponse } from "@/types"

export default function OwnerPetsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const pets = usePets()
  const [search, setSearch] = useState("")
  const [selectedSpecies, setSelectedSpecies] = useState("all")
  const [editingPet, setEditingPet] = useState<PetResponse | null>(null)
  const [deletingPet, setDeletingPet] = useState<PetResponse | null>(null)

  // Other pages link to the open form with ?add=1.
  const [searchParams, setSearchParams] = useSearchParams()
  const isAdding = searchParams.get("add") === "1"
  const openAddForm = () => setSearchParams({ add: "1" }, { replace: true, preventScrollReset: true })
  const closeAddForm = () => setSearchParams({}, { replace: true, preventScrollReset: true })

  const species = [...new Set(pets.data?.map((pet) => pet.species))]
  const wanted = search.trim().toLowerCase()
  const matches = (pets.data ?? []).filter(
    (pet) =>
      (selectedSpecies === "all" || pet.species === selectedSpecies) &&
      [pet.name, petSpeciesLabel(pet.species), pet.breed ?? ""].some((text) => text.toLowerCase().includes(wanted)),
  )

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-po-text">Quản lý thú cưng</h2>
          <p className="mt-1 text-sm text-po-text-muted">
            Thêm, chỉnh sửa và theo dõi hồ sơ sức khỏe của thú cưng.
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
        >
          <Plus className="size-4" />
          Thêm thú cưng
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-po-text-subtle" />
          <input
            type="text"
            aria-label="Tìm thú cưng"
            placeholder="Tìm kiếm theo tên, loài, giống..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-11 w-full rounded-full border border-po-border bg-white pl-10 pr-4 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2 rounded-full border border-po-border bg-po-surface-muted p-1">
          {["all", ...species].map((value) => (
            <button
              key={value}
              onClick={() => setSelectedSpecies(value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold transition",
                selectedSpecies === value ? "bg-white text-po-primary shadow-sm" : "text-po-text-muted hover:text-po-text",
              )}
            >
              {value === "all" ? "Tất cả" : petSpeciesLabel(value)}
            </button>
          ))}
        </div>
      </div>

      <DashboardSection title={pets.data ? `${matches.length} thú cưng` : "Thú cưng"}>
        <WhenLoaded query={pets}>
          {(all) =>
            all.length === 0 ? (
              <EmptyState
                icon={PawPrint}
                title="Chưa có thú cưng nào"
                description="Hãy thêm thú cưng đầu tiên của bạn để bắt đầu."
                action={
                  <button
                    onClick={openAddForm}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
                  >
                    <Plus className="size-4" />
                    Thêm thú cưng
                  </button>
                }
              />
            ) : matches.length === 0 ? (
              <EmptyState icon={PawPrint} title="Không tìm thấy thú cưng nào" description="Thử tìm kiếm với từ khóa khác." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {matches.map((pet) => (
                  <PetCard
                    key={pet.petId}
                    pet={pet}
                    onOpen={() => navigate(`/dashboard/owner/pets/${pet.petId}`)}
                    onEdit={() => setEditingPet(pet)}
                    onDelete={pet.ownerUserId === user?.id ? () => setDeletingPet(pet) : undefined}
                  />
                ))}
              </div>
            )
          }
        </WhenLoaded>
      </DashboardSection>

      {isAdding ? <PetModal onClose={closeAddForm} /> : null}
      {editingPet ? <PetModal pet={editingPet} onClose={() => setEditingPet(null)} /> : null}
      {deletingPet ? (
        <DeletePetDialog pet={deletingPet} onDeleted={() => setDeletingPet(null)} onClose={() => setDeletingPet(null)} />
      ) : null}
    </div>
  )
}
