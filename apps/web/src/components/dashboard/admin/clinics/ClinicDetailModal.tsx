import { BadgeCheck, Eye, FileText } from "lucide-react"

import { describeClinicStatus, hasLicenseFile } from "@/components/dashboard/admin/clinics/clinicReview"
import Modal from "@/components/ui/Modal"
import StatusBadge from "@/components/ui/StatusBadge"
import { formatDate } from "@/lib/format"
import { isPdfUrl } from "@/lib/isPdfUrl"
import type { ClinicListItemResponse } from "@/types"

interface ClinicDetailModalProps {
  clinic: ClinicListItemResponse
  onClose: () => void
  onLicense: () => void
}

export default function ClinicDetailModal({ clinic, onClose, onLicense }: ClinicDetailModalProps) {
  const isPdf = isPdfUrl(clinic.licenseImageUrl)

  return (
    <Modal
      title={clinic.clinicName}
      description="Chi tiết hồ sơ phòng khám"
      onClose={onClose}
      className="w-[min(768px,100%)]"
    >
      <div className="grid gap-4 md:grid-cols-[1fr_240px]">
        <div className="rounded-3xl bg-po-surface-muted/70 p-5 ring-1 ring-po-border/70">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/80">
              <BadgeCheck className="size-5" />
            </span>
            <div>
              <StatusBadge {...describeClinicStatus(clinic.status)} />
              <p className="mt-2 text-xs text-po-text-muted">Ngày đăng ký: {formatDate(clinic.createdAt)}</p>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <Detail label="Email" value={clinic.email ?? "Chưa có"} />
            <Detail label="Điện thoại" value={clinic.phone ?? "Chưa có"} />
            <Detail label="File giấy phép" value={hasLicenseFile(clinic) ? "Đã gửi" : "Chưa có"} />
            <Detail label="Trạng thái" value={describeClinicStatus(clinic.status).label} />
            <Detail label="Địa chỉ" value={clinic.address ?? "Chưa có địa chỉ"} className="sm:col-span-2" />
          </dl>

          {clinic.rejectedReason ? (
            <p className="mt-5 rounded-2xl bg-po-danger-soft px-4 py-3 text-sm font-semibold text-po-danger">
              Lý do từ chối: {clinic.rejectedReason}
            </p>
          ) : null}
        </div>

        <div className="rounded-3xl bg-white p-4 ring-1 ring-po-border/80">
          <p className="text-sm font-extrabold text-po-text">Ảnh giấy phép</p>
          {clinic.licenseImageUrl ? (
            <button
              type="button"
              onClick={onLicense}
              className="mt-3 block w-full overflow-hidden rounded-2xl bg-po-surface-muted text-left ring-1 ring-po-border/70 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {isPdf ? (
                <span className="flex h-48 w-full flex-col items-center justify-center gap-2 bg-white text-po-primary">
                  <FileText className="size-8" />
                  <span className="text-xs font-semibold">PDF giấy phép</span>
                </span>
              ) : (
                <img
                  src={clinic.licenseImageUrl}
                  alt={`Giấy phép phòng khám ${clinic.clinicName}`}
                  className="h-48 w-full object-cover"
                />
              )}
              <span className="flex items-center justify-center gap-1.5 px-3 py-3 text-xs font-semibold text-po-primary">
                {isPdf ? <FileText className="size-3.5" /> : <Eye className="size-3.5" />}
                {isPdf ? "Mở PDF" : "Xem ảnh lớn"}
              </span>
            </button>
          ) : (
            <p className="mt-3 rounded-2xl bg-po-surface-muted px-4 py-8 text-center text-sm font-semibold text-po-text-muted">
              Chưa có ảnh giấy phép
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}

function Detail({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.13em] text-po-text-subtle">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-po-text">{value}</dd>
    </div>
  )
}
