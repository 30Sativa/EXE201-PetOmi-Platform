import { ShieldAlert } from "lucide-react"
import { Navigate, Outlet } from "react-router-dom"

import EmptyState from "@/components/ui/EmptyState"
import ErrorState from "@/components/ui/ErrorState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"
import { useMyClinic } from "@/hooks/useClinicQueries"
import { hasClinicPermission, type ClinicPermission } from "@/lib/clinicPermissions"

export function RequireClinicPermission({ permission }: { permission: ClinicPermission }) {
  const { data: clinic, isLoading, isError, error, refetch } = useMyClinic()

  if (isLoading) {
    return (
      <div className="grid place-items-center rounded-[30px] bg-white/88 py-16 ring-1 ring-po-border/80">
        <LoadingSpinner />
      </div>
    )
  }

  if (isError && !clinic) {
    return <ErrorState title="Chưa tải được thông tin phòng khám" error={error} onRetry={refetch} />
  }

  if (!clinic) {
    return <Navigate to="/dashboard/owner/register-clinic" replace />
  }

  if (!hasClinicPermission(clinic, permission)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Không đủ quyền"
        description="Vai trò phòng khám hiện tại không được mở khu vực này."
      />
    )
  }

  return <Outlet />
}
