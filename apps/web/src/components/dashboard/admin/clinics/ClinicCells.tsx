import { AlertCircle, BadgeCheck, Calendar, CheckCircle2, Eye, MapPin, Phone, XCircle } from "lucide-react"

import CardButton from "@/components/dashboard/admin/CardButton"
import { describeClinicStatus, hasLicenseFile } from "@/components/dashboard/admin/clinics/clinicReview"
import StatusBadge from "@/components/ui/StatusBadge"
import { formatDate } from "@/lib/format"
import { isPdfUrl } from "@/lib/isPdfUrl"
import type { ClinicListItemResponse } from "@/types"

export interface ClinicItemProps {
  clinic: ClinicListItemResponse
  onDetail: () => void
  onLicense: () => void
  onApprove: () => void
  onReject: () => void
}

export default function ClinicCells({ clinic, onDetail, onLicense, onApprove, onReject }: ClinicItemProps) {
  return (
    <>
      <td>
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-sm font-bold text-po-primary">
            {clinic.clinicName.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-po-text">{clinic.clinicName}</p>
            {clinic.address ? (
              <p className="flex items-center gap-1.5 text-xs text-po-text-muted">
                <MapPin className="size-3 shrink-0" />
                <span className="truncate">{clinic.address}</span>
              </p>
            ) : null}
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
              <span className="inline-flex items-center gap-1 text-po-text-muted">
                <Calendar className="size-3" />
                {formatDate(clinic.createdAt)}
              </span>
              {hasLicenseFile(clinic) ? (
                <span className="inline-flex items-center gap-1 text-po-primary">
                  <BadgeCheck className="size-3" />
                  Đã gửi giấy phép
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </td>
      <td>
        <div className="space-y-1 text-xs text-po-text-muted">
          {clinic.email ? <p className="truncate">{clinic.email}</p> : null}
          {clinic.phone ? (
            <p className="flex items-center gap-1.5">
              <Phone className="size-3 shrink-0" />
              {clinic.phone}
            </p>
          ) : null}
        </div>
      </td>
      <td>
        {hasLicenseFile(clinic) ? (
          <div className="space-y-1 text-xs">
            <span className="flex items-center gap-1 text-po-success">
              <BadgeCheck className="size-3" />
              Đã có file
            </span>
            {clinic.licenseImageUrl ? (
              <button
                type="button"
                onClick={onLicense}
                className="flex items-center gap-1 font-semibold text-po-primary transition hover:text-po-primary-hover"
              >
                <Eye className="size-3" />
                {isPdfUrl(clinic.licenseImageUrl) ? "Mở PDF" : "Xem ảnh"}
              </button>
            ) : null}
          </div>
        ) : (
          <span className="flex items-center gap-1 text-xs text-po-warning">
            <AlertCircle className="size-3" />
            Chưa có file
          </span>
        )}
      </td>
      <td>
        <StatusBadge {...describeClinicStatus(clinic.status)} className="whitespace-nowrap" />
        {clinic.rejectedReason ? (
          <p className="mt-1 truncate text-[10px] text-po-text-muted" title={clinic.rejectedReason}>
            Lý do: {clinic.rejectedReason}
          </p>
        ) : null}
      </td>
      <td className="whitespace-nowrap text-sm text-po-text-muted">{formatDate(clinic.createdAt)}</td>
      <td>
        <div className="flex flex-wrap items-center gap-1.5">
          <CardButton icon={Eye} tone="neutral" onClick={onDetail} className="flex-none">Chi tiết</CardButton>
          {clinic.status === "Pending" ? (
            <>
              <CardButton icon={CheckCircle2} tone="success" onClick={onApprove} className="flex-none">Duyệt</CardButton>
              <CardButton icon={XCircle} tone="danger" onClick={onReject} className="flex-none">Từ chối</CardButton>
            </>
          ) : null}
        </div>
      </td>
    </>
  )
}
