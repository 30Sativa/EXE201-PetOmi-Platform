import { useState } from "react"
import { Link2, UserPlus } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import InviteModal from "@/components/dashboard/owner/sharing/InviteModal"
import PetAccessCard from "@/components/dashboard/owner/sharing/PetAccessCard"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import { useAuth } from "@/contexts/AuthContext"
import { usePets } from "@/hooks/usePets"
import { ACCESS_ROLES } from "@/lib/petDisplay"
import type { PetResponse } from "@/types"

export default function OwnerPetSharingPage() {
  const { user } = useAuth()
  const pets = usePets()
  /** The pets offered in the open invitation. */
  const [invitingTo, setInvitingTo] = useState<PetResponse[] | null>(null)

  // Only the owner of a pet may share it; the list also has the pets that others shared.
  const ownPets = (pets.data ?? []).filter((pet) => pet.ownerUserId === user?.id)

  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <h2 className="text-xl font-extrabold text-po-text">Chia sẻ thú cưng</h2>
        <p className="mt-1 text-sm text-po-text-muted">
          Chia sẻ quyền truy cập hồ sơ thú cưng với thành viên gia đình hoặc bác sĩ thú y.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[24px] border border-po-border bg-po-surface-muted p-4">
          <p className="text-sm font-semibold text-po-text-muted">Thú cưng</p>
          <p className="mt-2 text-2xl font-extrabold text-po-text">{pets.data ? ownPets.length : "-"}</p>
        </div>
        <div className="rounded-[24px] border border-po-border bg-po-surface-muted p-4">
          <p className="text-sm font-semibold text-po-text-muted">Quyền hạn</p>
          <p className="mt-2 text-sm font-bold text-po-text">{ACCESS_ROLES.map(({ label }) => label).join(" · ")}</p>
        </div>
        <div className="grid justify-items-start gap-2 rounded-[24px] border border-po-border bg-po-surface-muted p-4">
          <p className="text-sm font-semibold text-po-text-muted">Mời người dùng</p>
          {ownPets.length > 0 ? (
            <SmallButton icon={UserPlus} onClick={() => setInvitingTo(ownPets)}>Mời</SmallButton>
          ) : null}
        </div>
      </div>

      <DashboardSection title="Quản lý chia sẻ" subtitle="Chọn thú cưng để xem và quản lý quyền truy cập.">
        <WhenLoaded query={pets}>
          {() =>
            ownPets.length === 0 ? (
              <EmptyState
                icon={Link2}
                title="Chưa có thú cưng nào"
                description="Hãy thêm thú cưng trước để có thể chia sẻ quyền truy cập."
              />
            ) : (
              <div className="grid gap-3">
                {ownPets.map((pet) => (
                  <PetAccessCard key={pet.petId} pet={pet} onInvite={() => setInvitingTo([pet])} />
                ))}
              </div>
            )
          }
        </WhenLoaded>
      </DashboardSection>

      <div className="rounded-2xl border border-po-border bg-po-surface-muted p-4">
        <p className="text-sm font-semibold text-po-text">Về quyền truy cập</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <RoleCard title="👁 Người xem" description="Chỉ xem hồ sơ, lịch hẹn và lịch sử khám của thú cưng." />
          <RoleCard title="✏️ Người chỉnh sửa" description="Xem và cập nhật hồ sơ sức khỏe, ghi nhận cân nặng." />
        </div>
      </div>

      {invitingTo ? <InviteModal pets={invitingTo} onClose={() => setInvitingTo(null)} /> : null}
    </div>
  )
}

function RoleCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-po-border bg-white p-3">
      <p className="text-sm font-bold text-po-text">{title}</p>
      <p className="mt-1 text-xs text-po-text-muted">{description}</p>
    </div>
  )
}
