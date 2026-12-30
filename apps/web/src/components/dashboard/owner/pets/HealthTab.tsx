import { useState } from "react"
import { Heart, Pencil } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import HealthProfileModal from "@/components/dashboard/owner/pets/HealthProfileModal"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { usePetHealthProfile, usePetWeightLogs } from "@/hooks/usePets"
import { formatNumber } from "@/lib/format"
import { neuteredLabel } from "@/lib/petDisplay"

export default function HealthTab({ petId }: { petId: string }) {
  const health = usePetHealthProfile(petId)
  const { data: weightLogs } = usePetWeightLogs(petId)
  const [isEditing, setIsEditing] = useState(false)
  const latestWeightKg = weightLogs?.[0]?.weightKg

  return (
    <DashboardSection
      title="Hồ sơ sức khỏe"
      action={
        health.data === undefined ? null : (
          <div className="flex items-center gap-2">
            <StatusBadge variant={health.data ? "success" : "default"} label={health.data ? "Đã có" : "Chưa có"} />
            <SmallButton icon={Pencil} onClick={() => setIsEditing(true)}>
              {health.data ? "Sửa" : "Tạo"}
            </SmallButton>
          </div>
        )
      }
    >
      <WhenLoaded query={health}>
        {(profile) => (
          <>
            {profile ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Fact label="Cân nặng hiện tại" value={latestWeightKg ? `${formatNumber(latestWeightKg)} kg` : "-"} />
                <Fact label="Màu lông" value={profile.color || "-"} />
                <Fact label="Triệt sản" value={neuteredLabel(profile.isNeutered)} />
                <Fact label="Số microchip" value={profile.microchipNumber || "-"} />
                <LongFact label="Dị ứng" value={profile.allergies} />
                <LongFact label="Bệnh mãn tính" value={profile.chronicConditions} />
              </div>
            ) : (
              <EmptyState
                icon={Heart}
                title="Chưa có hồ sơ sức khỏe"
                description="Tạo hồ sơ sức khỏe để theo dõi tình trạng của thú cưng."
              />
            )}
            {isEditing ? (
              <HealthProfileModal
                petId={petId}
                profile={profile}
                latestWeightKg={latestWeightKg}
                onClose={() => setIsEditing(false)}
              />
            ) : null}
          </>
        )}
      </WhenLoaded>
    </DashboardSection>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1.5">
      <p className="text-xs font-semibold text-po-text-muted">{label}</p>
      <p className="text-lg font-extrabold text-po-text">{value}</p>
    </div>
  )
}

function LongFact({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="grid gap-1.5 sm:col-span-2">
      <p className="text-xs font-semibold text-po-text-muted">{label}</p>
      <p className="text-sm text-po-text">{value || "Không có thông tin"}</p>
    </div>
  )
}
