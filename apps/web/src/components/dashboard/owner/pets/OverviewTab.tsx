import type { UseQueryResult } from "@tanstack/react-query"
import { Activity, Heart, Weight } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import MetricCard from "@/components/dashboard/MetricCard"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import { usePetHealthProfile, usePetWeightLogs } from "@/hooks/usePets"
import { petSpeciesLabel } from "@/lib/clinicDisplay"
import { formatDate, formatNumber, formatPetAge } from "@/lib/format"
import { neuteredLabel, petGenderLabel } from "@/lib/petDisplay"
import type { PetResponse } from "@/types"

/** What a query has to show in one small place, where a spinner or a retry button has no room. */
function shortText<T>(query: UseQueryResult<T>, textOf: (data: T) => string) {
  if (query.data !== undefined) return textOf(query.data)
  return query.isError ? "Không tải được" : "Đang tải..."
}

export default function OverviewTab({ pet }: { pet: PetResponse }) {
  const health = usePetHealthProfile(pet.petId)
  const weightLogs = usePetWeightLogs(pet.petId)

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 md:grid-cols-3">
        <MetricCard
          icon={Activity}
          tone="info"
          label="Tuổi"
          value={formatPetAge(pet.dateOfBirth) ?? "Chưa có ngày sinh"}
          hint={pet.isBirthDateEstimated ? "Ngày sinh ước lượng" : formatDate(pet.dateOfBirth)}
        />
        <MetricCard
          icon={Weight}
          tone="info"
          label="Cân nặng"
          value={shortText(weightLogs, ([latest]) => (latest ? `${formatNumber(latest.weightKg)} kg` : "Chưa ghi nhận"))}
          hint={weightLogs.data ? `${weightLogs.data.length} lần theo dõi` : undefined}
        />
        <MetricCard
          icon={Heart}
          tone="info"
          label="Sức khỏe"
          value={shortText(health, (profile) => (profile ? "Đã có hồ sơ" : "Chưa có hồ sơ"))}
          hint={health.data?.updatedAt ? formatDate(health.data.updatedAt) : "Chưa cập nhật"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <DashboardSection title="Hồ sơ thú cưng" subtitle="Các thông tin nhận diện và chăm sóc thường dùng.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Fact label="Loài" value={petSpeciesLabel(pet.species)} />
            <Fact label="Giống" value={pet.breed || "-"} />
            <Fact label="Giới tính" value={petGenderLabel(pet.gender)} />
            <Fact label="Ngày sinh" value={formatDate(pet.dateOfBirth)} />
            <Fact label="Màu lông" value={shortText(health, (profile) => profile?.color || "-")} />
            <Fact label="Triệt sản" value={shortText(health, (profile) => neuteredLabel(profile?.isNeutered))} />
            <Fact label="Ngày tạo hồ sơ" value={formatDate(pet.createdAt)} />
          </div>
        </DashboardSection>

        <DashboardSection title="Theo dõi sức khỏe" subtitle="Những dữ liệu cần nhìn nhanh trước khi chăm sóc.">
          <WhenLoaded query={health}>
            {(profile) =>
              profile ? (
                <div className="grid gap-3">
                  <Fact label="Dị ứng" value={profile.allergies || "Chưa có thông tin"} />
                  <Fact label="Bệnh mãn tính" value={profile.chronicConditions || "Chưa có thông tin"} />
                  <Fact label="Số microchip" value={profile.microchipNumber || "Chưa gắn"} />
                  <Fact label="Cập nhật lần cuối" value={profile.updatedAt ? formatDate(profile.updatedAt) : "Chưa cập nhật"} />
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-po-border bg-po-surface-muted p-4">
                  <p className="text-sm font-semibold text-po-text">Chưa có hồ sơ sức khỏe</p>
                  <p className="mt-1 text-sm text-po-text-muted">
                    Tạo hồ sơ sức khỏe để lưu cân nặng, dị ứng, bệnh mãn tính và microchip.
                  </p>
                </div>
              )
            }
          </WhenLoaded>
        </DashboardSection>
      </div>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-po-border bg-po-surface-muted/60 p-3">
      <p className="text-xs font-semibold text-po-text-subtle">{label}</p>
      <p className="mt-1 break-words text-sm font-bold text-po-text">{value}</p>
    </div>
  )
}
