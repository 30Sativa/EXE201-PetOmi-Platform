import { Link2 } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import HealthShareList from "@/components/dashboard/owner/sharing/HealthShareList"
import PetAccessList from "@/components/dashboard/owner/sharing/PetAccessList"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import { usePetAccess } from "@/hooks/usePets"
import { ACCESS_ROLES } from "@/lib/petDisplay"
import type { PetResponse } from "@/types"

interface SharingTabProps {
  pet: PetResponse
  onCreateHealthShare: () => void
}

export default function SharingTab({ pet, onCreateHealthShare }: SharingTabProps) {
  const access = usePetAccess(pet.petId)

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Figure
          label="Người được chia sẻ"
          value={access.data ? String(access.data.filter(({ isExpired }) => !isExpired).length) : "-"}
        />
        <Figure label="Tổng quyền" value={ACCESS_ROLES.map(({ label }) => label).join(" · ")} />
      </div>

      <HealthShareList petId={pet.petId} petName={pet.name} onCreate={onCreateHealthShare} />

      <DashboardSection title={`Quản lý chia sẻ ${pet.name}`}>
        <WhenLoaded query={access}>
          {(accessList) =>
            accessList.length === 0 ? (
              <EmptyState
                icon={Link2}
                title="Chưa có ai được chia sẻ quyền truy cập"
                description={`Chia sẻ quyền truy cập ${pet.name} với thành viên gia đình hoặc bác sĩ thú y.`}
              />
            ) : (
              <PetAccessList petId={pet.petId} accessList={accessList} />
            )
          }
        </WhenLoaded>
      </DashboardSection>
    </div>
  )
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-po-border bg-white p-4">
      <p className="text-sm font-semibold text-po-text-muted">{label}</p>
      <p className="mt-1 text-2xl font-extrabold text-po-text">{value}</p>
    </div>
  )
}
