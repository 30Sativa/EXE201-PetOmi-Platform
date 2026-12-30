import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { AlertCircle, AlertTriangle, Bell, BellOff, ShieldAlert } from "lucide-react"

import AdminTabs, { type AdminTab } from "@/components/dashboard/admin/AdminTabs"
import AlertCard from "@/components/dashboard/admin/alerts/AlertCard"
import { ApproveClinicDialog, RejectClinicDialog } from "@/components/dashboard/admin/clinics/ClinicReviewDialogs"
import { ToggleUserDialog } from "@/components/dashboard/admin/users/UserActionDialogs"
import AdminPageHeader from "@/components/dashboard/AdminPageHeader"
import EmptyState from "@/components/ui/EmptyState"
import ErrorState from "@/components/ui/ErrorState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"
import { queryKeys } from "@/lib/queryKeys"
import { getAdminAlertsApi } from "@/services/admin.service"
import type { AdminAlertSeverity, AdminAlertType, AdminUserListResponse, ClinicListItemResponse } from "@/types"

const MAX_ALERTS = 100
const SEVERITY_ORDER: AdminAlertSeverity[] = ["high", "medium", "low"]

const TYPE_TABS: AdminTab<"all" | AdminAlertType>[] = [
  { value: "all", label: "Tất cả loại" },
  { value: "pending_clinic", label: "Phòng khám" },
  { value: "inactive_user", label: "Tài khoản" },
  { value: "unverified_user", label: "Chưa xác thực" },
]

export default function AdminAlertsPage() {
  const [severity, setSeverity] = useState<"all" | AdminAlertSeverity>("all")
  const [type, setType] = useState<"all" | AdminAlertType>("all")
  const [approving, setApproving] = useState<ClinicListItemResponse | null>(null)
  const [rejecting, setRejecting] = useState<ClinicListItemResponse | null>(null)
  const [activating, setActivating] = useState<AdminUserListResponse | null>(null)

  const { data, isPending, error, refetch } = useQuery({
    queryKey: queryKeys.admin.alerts(MAX_ALERTS),
    queryFn: () => getAdminAlertsApi({ maxItems: MAX_ALERTS }),
  })
  const stats = data?.stats

  const alerts = (data?.items ?? [])
    .filter((alert) => (severity === "all" || alert.severity === severity) && (type === "all" || alert.type === type))
    .sort(
      (left, right) =>
        SEVERITY_ORDER.indexOf(left.severity) - SEVERITY_ORDER.indexOf(right.severity) ||
        new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime(),
    )

  return (
    <div className="grid grid-cols-1 gap-5">
      <AdminPageHeader
        kicker="Trung tâm cảnh báo"
        title="Trung tâm cảnh báo"
        description="Theo dõi các thông báo, yêu cầu chờ duyệt và hành động cần xử lý nhanh. Ưu tiên các cảnh báo mức cao trước."
        icon={ShieldAlert}
        metrics={[
          { label: "Tổng cảnh báo", value: stats?.total, icon: ShieldAlert },
          { label: "Nguy hiểm", value: stats?.high, icon: AlertCircle, tone: "danger" },
          { label: "Cần chú ý", value: stats?.medium, icon: AlertTriangle, tone: "warning" },
          { label: "Thấp", value: stats?.low, icon: Bell, tone: "muted" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <AdminTabs
          label="Mức độ"
          value={severity}
          onChange={setSeverity}
          tabs={[
            { value: "all", label: "Tất cả", count: stats?.total },
            { value: "high", label: "Nguy hiểm", count: stats?.high, countClassName: "bg-po-danger/20 text-po-danger" },
            { value: "medium", label: "Cần chú ý", count: stats?.medium, countClassName: "bg-po-warning/20 text-po-warning" },
            { value: "low", label: "Thấp", count: stats?.low },
          ]}
        />
        <AdminTabs label="Loại cảnh báo" tabs={TYPE_TABS} value={type} onChange={setType} />
      </div>

      <div className="grid gap-3">
        {alerts.map((alert) => (
          <AlertCard
            key={alert.alertId}
            alert={alert}
            onApproveClinic={setApproving}
            onRejectClinic={setRejecting}
            onActivateUser={setActivating}
          />
        ))}

        {alerts.length === 0 ? (
          <div className="grid place-items-center rounded-[28px] bg-white py-8 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80">
            {isPending ? (
              <LoadingSpinner className="my-12" />
            ) : data ? (
              <EmptyState
                icon={BellOff}
                title="Không có cảnh báo nào"
                description="Hệ thống hiện tại không có thông báo hay hành động cần xử lý."
              />
            ) : (
              <ErrorState error={error} onRetry={refetch} />
            )}
          </div>
        ) : null}
      </div>

      {approving ? <ApproveClinicDialog clinic={approving} onClose={() => setApproving(null)} /> : null}
      {rejecting ? <RejectClinicDialog clinic={rejecting} onClose={() => setRejecting(null)} /> : null}
      {activating ? <ToggleUserDialog user={activating} onClose={() => setActivating(null)} /> : null}
    </div>
  )
}
