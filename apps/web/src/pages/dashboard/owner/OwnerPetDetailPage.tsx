import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router-dom"

import DeletePetDialog from "@/components/dashboard/owner/pets/DeletePetDialog"
import HealthTab from "@/components/dashboard/owner/pets/HealthTab"
import MedicalTab from "@/components/dashboard/owner/pets/MedicalTab"
import OverviewTab from "@/components/dashboard/owner/pets/OverviewTab"
import PetHeader from "@/components/dashboard/owner/pets/PetHeader"
import PetModal from "@/components/dashboard/owner/pets/PetModal"
import PetRemindersTab from "@/components/dashboard/owner/pets/PetRemindersTab"
import PhotosTab from "@/components/dashboard/owner/pets/PhotosTab"
import SharingTab from "@/components/dashboard/owner/pets/SharingTab"
import WeightTab from "@/components/dashboard/owner/pets/WeightTab"
import ShareHealthProfileModal from "@/components/dashboard/owner/sharing/ShareHealthProfileModal"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import TabFilter from "@/components/ui/TabFilter"
import { useAuth } from "@/contexts/AuthContext"
import { usePet } from "@/hooks/usePets"
import { hasStatus } from "@/lib/apiError"
import type { PetResponse } from "@/types"

type Tab = "overview" | "health" | "weight" | "medical" | "photos" | "sharing" | "reminders"

const TABS: Array<{ value: Tab; label: string }> = [
  { value: "overview", label: "Tổng quan" },
  { value: "health", label: "Sức khỏe" },
  { value: "weight", label: "Cân nặng" },
  { value: "medical", label: "Hồ sơ y tế" },
  { value: "photos", label: "Ảnh" },
  { value: "sharing", label: "Chia sẻ" },
  { value: "reminders", label: "Nhắc nhở" },
]

export default function OwnerPetDetailPage() {
  const { petId = "" } = useParams()
  const pet = usePet(petId)

  if (!pet.data && hasStatus(pet.error, 404)) return <NoSuchPet />

  // The key: another pet starts on its first tab again, without open dialogs of this one.
  return <WhenLoaded query={pet}>{(loaded) => <PetDetail key={petId} pet={loaded} />}</WhenLoaded>
}

function PetDetail({ pet }: { pet: PetResponse }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>("overview")
  const [dialog, setDialog] = useState<"edit" | "delete" | "share" | null>(null)
  const closeDialog = () => setDialog(null)

  const isOwner = pet.ownerUserId === user?.id

  return (
    <div className="grid grid-cols-1 gap-6">
      <PetHeader
        pet={pet}
        isOwner={isOwner}
        onShare={() => setDialog("share")}
        onEdit={() => setDialog("edit")}
        onDelete={() => setDialog("delete")}
      />

      <TabFilter tabs={TABS.filter(({ value }) => isOwner || value !== "sharing")} activeTab={tab} onChange={setTab} />

      {tab === "overview" ? <OverviewTab pet={pet} /> : null}
      {tab === "health" ? <HealthTab petId={pet.petId} /> : null}
      {tab === "weight" ? <WeightTab petId={pet.petId} /> : null}
      {tab === "medical" ? <MedicalTab petId={pet.petId} /> : null}
      {tab === "photos" ? <PhotosTab petId={pet.petId} /> : null}
      {tab === "sharing" ? <SharingTab pet={pet} onCreateHealthShare={() => setDialog("share")} /> : null}
      {tab === "reminders" ? <PetRemindersTab petId={pet.petId} /> : null}

      {dialog === "edit" ? <PetModal pet={pet} onClose={closeDialog} /> : null}
      {dialog === "share" ? <ShareHealthProfileModal petId={pet.petId} petName={pet.name} onClose={closeDialog} /> : null}
      {dialog === "delete" ? (
        <DeletePetDialog pet={pet} onDeleted={() => navigate("/dashboard/owner/pets")} onClose={closeDialog} />
      ) : null}
    </div>
  )
}

function NoSuchPet() {
  return (
    <div className="flex flex-col items-center gap-4 py-20">
      <p className="text-po-text-muted">Không tìm thấy thú cưng.</p>
      <Link
        to="/dashboard/owner/pets"
        className="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white"
      >
        <ArrowLeft className="size-4" />
        Quay lại
      </Link>
    </div>
  )
}
