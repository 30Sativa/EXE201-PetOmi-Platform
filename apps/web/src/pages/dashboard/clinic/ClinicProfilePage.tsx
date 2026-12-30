import { Building2, CalendarDays } from "lucide-react"

import ClinicInfoForm from "@/components/dashboard/clinic/profile/ClinicInfoForm"
import ClinicLocationForm from "@/components/dashboard/clinic/profile/ClinicLocationForm"
import QueryState from "@/components/dashboard/clinic/QueryState"
import DashboardSection from "@/components/dashboard/DashboardSection"
import StatusBadge from "@/components/ui/StatusBadge"
import { useClinicPublicProfile, useCurrentClinic } from "@/hooks/useClinicQueries"
import { clinicStatusLabel } from "@/lib/clinicDisplay"
import { formatDate } from "@/lib/format"

export default function ClinicProfilePage() {
  const clinic = useCurrentClinic()
  const profile = useClinicPublicProfile()

  return (
    <div className="grid grid-cols-1 gap-5">
      <section className="overflow-hidden rounded-[30px] bg-white/90 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-[22px] bg-po-primary-soft text-po-primary ring-1 ring-po-border/80">
              {clinic.logoUrl ? (
                <img src={clinic.logoUrl} alt={clinic.clinicName} className="size-full object-cover" />
              ) : (
                <Building2 className="size-7" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-po-text-subtle">Hồ sơ phòng khám</p>
              <h2 className="mt-1 truncate text-2xl font-extrabold leading-tight text-po-text">{clinic.clinicName}</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-po-text-muted">
                Cập nhật thông tin chủ nuôi nhìn thấy khi tìm phòng khám và đặt lịch.
              </p>
            </div>
          </div>

          <div className="grid gap-2 rounded-2xl bg-po-surface-muted/70 px-4 py-3 text-sm ring-1 ring-po-border/70 sm:min-w-56">
            <div className="flex items-center justify-between gap-3">
              <StatusBadge variant={clinic.status === "Approved" ? "success" : "warning"} label={clinicStatusLabel(clinic.status)} />
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-po-text-subtle">
                <CalendarDays className="size-3.5" />
                {formatDate(clinic.createdAt)}
              </span>
            </div>
            <p className="truncate text-xs font-semibold text-po-text-muted">{clinic.email || "Chưa có email công khai"}</p>
          </div>
        </div>
      </section>

      <DashboardSection
        title="Thông tin công khai"
        subtitle="Tên, logo, mô tả và giờ mở cửa sẽ hiển thị ở luồng đặt lịch của chủ nuôi."
      >
        <QueryState query={profile} errorTitle="Chưa tải được hồ sơ phòng khám">
          {(loaded) => <ClinicInfoForm profile={loaded} />}
        </QueryState>
      </DashboardSection>

      <DashboardSection
        title="Khu vực và lịch đặt hẹn"
        subtitle="Tọa độ giúp chủ nuôi tìm phòng khám gần họ. Khoảng nghỉ giúp hạn chế các lịch bị đặt sát nhau."
      >
        <ClinicLocationForm />
      </DashboardSection>
    </div>
  )
}
