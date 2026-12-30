import { Building2 } from "lucide-react"
import { Link } from "react-router-dom"

import { describeClinicStatus, hasLicenseFile } from "@/components/dashboard/admin/clinics/clinicReview"
import StatusBadge from "@/components/ui/StatusBadge"
import { formatDate } from "@/lib/format"
import type { ClinicListItemResponse } from "@/types"

export default function ClinicReviewRow({ clinic }: { clinic: ClinicListItemResponse }) {
  return (
    <div className="grid gap-4 rounded-2xl bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70 transition hover:bg-white hover:shadow-sm hover:shadow-orange-200/20 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="grid size-9 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/80">
            <Building2 className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-po-text">{clinic.clinicName}</p>
            <p className="truncate text-xs text-po-text-muted">{clinic.address ?? "Chưa có địa chỉ"}</p>
          </div>
          <StatusBadge {...describeClinicStatus(clinic.status)} />
        </div>
        <div className="mt-3 grid gap-2 text-xs text-po-text-muted sm:grid-cols-3">
          <span>Giấy phép: {hasLicenseFile(clinic) ? "Đã gửi file" : "Chưa có file"}</span>
          <span>Email: {clinic.email ?? "Chưa có"}</span>
          <span>Ngày gửi: {formatDate(clinic.createdAt)}</span>
        </div>
      </div>

      <Link
        to="/dashboard/admin/clinics"
        className="inline-flex h-9 items-center rounded-xl bg-po-primary-soft px-3 text-xs font-semibold text-po-primary transition hover:-translate-y-0.5 hover:bg-po-primary hover:text-white active:translate-y-0"
      >
        Xem hồ sơ
      </Link>
    </div>
  )
}
