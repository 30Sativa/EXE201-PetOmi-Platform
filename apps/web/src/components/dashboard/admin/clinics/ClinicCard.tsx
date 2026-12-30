import { CheckCircle2, Eye, XCircle } from "lucide-react"

import CardButton from "@/components/dashboard/admin/CardButton"
import type { ClinicItemProps } from "@/components/dashboard/admin/clinics/ClinicCells"
import { describeClinicStatus, hasLicenseFile } from "@/components/dashboard/admin/clinics/clinicReview"
import StatusBadge from "@/components/ui/StatusBadge"
import { formatDate } from "@/lib/format"

export default function ClinicCard({ clinic, onDetail, onLicense, onApprove, onReject }: ClinicItemProps) {
  return (
    <article className="rounded-[24px] bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-sm font-extrabold text-po-primary ring-1 ring-po-border/80">
          {clinic.clinicName.charAt(0).toUpperCase()}
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-extrabold text-po-text">{clinic.clinicName}</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-po-text-muted">{clinic.address ?? "Chưa có địa chỉ"}</p>
          </div>
          <StatusBadge {...describeClinicStatus(clinic.status)} />
        </div>
      </div>

      <div className="mt-4 grid gap-2 rounded-2xl bg-white/70 p-3 text-xs text-po-text-muted ring-1 ring-po-border/60">
        <span>Email: {clinic.email ?? "Chưa có"}</span>
        <span>Điện thoại: {clinic.phone ?? "Chưa có"}</span>
        <span>File giấy phép: {hasLicenseFile(clinic) ? "Đã gửi" : "Chưa có"}</span>
        <span>Ngày đăng ký: {formatDate(clinic.createdAt)}</span>
        {clinic.rejectedReason ? <span>Lý do: {clinic.rejectedReason}</span> : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <CardButton icon={Eye} tone="neutral" onClick={onDetail}>Chi tiết</CardButton>
        {clinic.licenseImageUrl ? (
          <CardButton icon={Eye} tone="primary" onClick={onLicense}>Giấy phép</CardButton>
        ) : null}
        {clinic.status === "Pending" ? (
          <>
            <CardButton icon={CheckCircle2} tone="success" onClick={onApprove}>Duyệt</CardButton>
            <CardButton icon={XCircle} tone="danger" onClick={onReject}>Từ chối</CardButton>
          </>
        ) : null}
      </div>
    </article>
  )
}
