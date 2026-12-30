import {
  Building2,
  CalendarClock,
  ClipboardList,
  ClipboardPlus,
  CreditCard,
  LayoutDashboard,
  PackageSearch,
  Search,
  Settings,
  Stethoscope,
  UserRoundCog,
  Wrench,
} from "lucide-react"

import DashboardShell, { type DashboardMenuItem } from "@/components/dashboard/DashboardShell"
import { useMyClinic } from "@/hooks/useClinicQueries"
import { staffRoleDescription, staffRoleLabel } from "@/lib/clinicDisplay"
import { CLINIC_PERMISSIONS, hasAnyClinicPermission, type ClinicPermission } from "@/lib/clinicPermissions"

const MENU: Array<DashboardMenuItem & { permissions?: ClinicPermission[] }> = [
  { label: "Tổng quan", to: "/dashboard/clinic", icon: LayoutDashboard, exact: true },
  { label: "Lịch hẹn", to: "/dashboard/clinic/appointments", icon: CalendarClock, permissions: [CLINIC_PERMISSIONS.VIEW_APPOINTMENTS] },
  { label: "Tiếp nhận", to: "/dashboard/clinic/pet-intake", icon: Search },
  { label: "Nhân sự", to: "/dashboard/clinic/doctors", icon: Stethoscope, permissions: [CLINIC_PERMISSIONS.MANAGE_STAFF] },
  { label: "Dịch vụ", to: "/dashboard/clinic/services", icon: Wrench, permissions: [CLINIC_PERMISSIONS.EDIT_INFO] },
  { label: "Kho", to: "/dashboard/clinic/inventory", icon: PackageSearch, permissions: [CLINIC_PERMISSIONS.VIEW_INVENTORY] },
  { label: "Thu ngân", to: "/dashboard/clinic/billing", icon: CreditCard, exact: true, permissions: [CLINIC_PERMISSIONS.VIEW_INVOICE] },
  { label: "Đối soát", to: "/dashboard/clinic/billing/reconciliation", icon: ClipboardList, permissions: [CLINIC_PERMISSIONS.RECONCILE_PAYMENT] },
  { label: "Hồ sơ phòng khám", to: "/dashboard/clinic/profile", icon: ClipboardPlus, permissions: [CLINIC_PERMISSIONS.EDIT_INFO] },
  { label: "Thanh toán", to: "/dashboard/clinic/payments", icon: Settings, permissions: [CLINIC_PERMISSIONS.CONFIGURE_PAYMENT] },
]

export default function ClinicDashboardLayout() {
  const { data: clinic } = useMyClinic()
  const name = clinic?.clinicName?.trim() || "PetOmi"

  return (
    <DashboardShell
      seoTitle="Khu quản lý phòng khám"
      eyebrow="Phòng khám của bạn"
      title="Quản lý phòng khám"
      homePath="/dashboard/clinic"
      menu={MENU.filter(({ permissions = [] }) => hasAnyClinicPermission(clinic, permissions))}
      account={{
        name,
        description: "Vận hành phòng khám",
        picture: (
          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-po-primary-soft text-po-primary ring-2 ring-po-primary-soft">
            {clinic?.logoUrl ? (
              <img src={clinic.logoUrl} alt={name} className="size-full object-cover" />
            ) : (
              <Building2 className="size-5" />
            )}
          </span>
        ),
      }}
      note={clinic ? <StaffRole role={clinic.clinicRoleName} /> : null}
      feedbackPath="/dashboard/clinic/feedback"
    />
  )
}

function StaffRole({ role }: { role: string | null }) {
  return (
    <div className="flex items-start gap-2 rounded-2xl bg-po-surface-muted/70 p-3 ring-1 ring-po-border/70 max-lg:ring-0">
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-po-primary ring-1 ring-po-border/70">
        <UserRoundCog className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-extrabold text-po-text">{staffRoleLabel(role)}</p>
        <p className="mt-1 line-clamp-3 text-[11px] font-medium leading-4 text-po-text-muted">
          {staffRoleDescription(role)}
        </p>
      </div>
    </div>
  )
}
