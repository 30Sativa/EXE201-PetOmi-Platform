import {
  AlertCircle,
  AlertTriangle,
  BadgeCheck,
  Bell,
  CheckCircle2,
  Clock,
  UserCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import CardButton from "@/components/dashboard/admin/CardButton"
import { hasLicenseFile } from "@/components/dashboard/admin/clinics/clinicReview"
import { formatRelativeTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type {
  AdminAlertItemResponse,
  AdminAlertSeverity,
  AdminUserListResponse,
  ClinicListItemResponse,
} from "@/types"

const SEVERITIES: Record<AdminAlertSeverity, { label: string; icon: LucideIcon; ring: string; colors: string }> = {
  high: {
    label: "Nguy hiểm",
    icon: AlertCircle,
    ring: "shadow-orange-200/20 ring-po-danger/20",
    colors: "bg-po-danger-soft text-po-danger",
  },
  medium: {
    label: "Cần chú ý",
    icon: AlertTriangle,
    ring: "shadow-orange-200/10 ring-po-warning/20",
    colors: "bg-po-warning-soft text-po-warning",
  },
  low: {
    label: "Thấp",
    icon: Bell,
    ring: "shadow-orange-200/5 ring-po-border/60",
    colors: "bg-po-surface-muted text-po-text-muted",
  },
}

interface AlertCardProps {
  alert: AdminAlertItemResponse
  onApproveClinic: (clinic: ClinicListItemResponse) => void
  onRejectClinic: (clinic: ClinicListItemResponse) => void
  onActivateUser: (user: AdminUserListResponse) => void
}

export default function AlertCard({ alert, onApproveClinic, onRejectClinic, onActivateUser }: AlertCardProps) {
  const { label, icon: Icon, ring, colors } = SEVERITIES[alert.severity]
  const { clinic, user } = alert

  return (
    <article className={cn("flex flex-col gap-4 rounded-[24px] bg-white p-5 shadow-sm ring-1 transition hover:shadow-md sm:flex-row sm:items-start", ring)}>
      <span className={cn("mt-0.5 grid size-10 shrink-0 place-items-center rounded-2xl", colors)}>
        <Icon className="size-4" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-po-text">{alert.title}</h3>
            <p className="mt-1 text-xs text-po-text-muted">{alert.description}</p>
          </div>
          <div className="shrink-0 sm:text-right">
            <span className={cn("inline-flex rounded-2xl px-2.5 py-0.5 text-[10px] font-semibold", colors)}>{label}</span>
            <p className="mt-1 flex items-center gap-1 text-[10px] text-po-text-muted sm:justify-end">
              <Clock className="size-3" />
              {formatRelativeTime(alert.timestamp)}
            </p>
          </div>
        </div>

        {alert.type === "pending_clinic" && clinic ? (
          <Details
            icon={hasLicenseFile(clinic) ? BadgeCheck : AlertCircle}
            text={hasLicenseFile(clinic) ? "Đã gửi file giấy phép" : "Chưa có file giấy phép"}
            className={hasLicenseFile(clinic) ? "text-po-success" : "text-po-warning"}
          >
            <CardButton icon={CheckCircle2} tone="success" onClick={() => onApproveClinic(clinic)}>Duyệt</CardButton>
            <CardButton icon={XCircle} tone="danger" onClick={() => onRejectClinic(clinic)}>Từ chối</CardButton>
          </Details>
        ) : null}

        {alert.type === "inactive_user" && user ? (
          <Details icon={UserCheck} text="Tài khoản bị khóa" className="text-po-text-muted">
            <CardButton icon={UserCheck} tone="primary" onClick={() => onActivateUser(user)}>Mở khóa</CardButton>
          </Details>
        ) : null}

        {alert.type === "unverified_user" ? (
          <Details icon={AlertTriangle} text="Email chưa xác thực" className="text-po-warning" />
        ) : null}
      </div>
    </article>
  )
}

function Details({ icon: Icon, text, className, children }: {
  icon: LucideIcon
  text: string
  className: string
  children?: React.ReactNode
}) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <span className={cn("inline-flex items-center gap-1.5 text-xs", className)}>
        <Icon className="size-3" />
        {text}
      </span>
      {children ? <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">{children}</div> : null}
    </div>
  )
}
