import { ArrowRight, Building2, CheckCircle2, FileText } from "lucide-react"
import { Link } from "react-router-dom"

import DashboardSection from "@/components/dashboard/DashboardSection"
import StatusBadge from "@/components/ui/StatusBadge"
import { clinicStatusLabel } from "@/lib/clinicDisplay"
import { formatDate } from "@/lib/format"
import { isPdfUrl } from "@/lib/isPdfUrl"
import { cn } from "@/lib/utils"
import type { MyClinicResponse } from "@/types"

const REVIEWS = {
  Approved: {
    variant: "success",
    className: "bg-po-success-soft text-po-success",
    title: "Đã được duyệt",
    description: "Bạn có thể vào dashboard phòng khám và bắt đầu quản lý lịch hẹn.",
    hint: "Phòng khám đang hoạt động",
  },
  Rejected: {
    variant: "danger",
    className: "bg-po-danger-soft text-po-danger",
    title: "Cần bổ sung hồ sơ",
    description: "Hồ sơ bị từ chối. Hãy kiểm tra lý do và chuẩn bị nộp lại khi chức năng nộp lại được mở.",
    hint: "Cần chủ phòng khám xử lý",
  },
  Pending: {
    variant: "warning",
    className: "bg-po-primary-soft text-po-primary",
    title: "Đang chờ duyệt",
    description: "Admin đang kiểm tra giấy phép và thông tin liên hệ của phòng khám.",
    hint: "Thường xử lý sau khi giấy phép hợp lệ",
  },
} as const

const reviewOf = (status: string) => REVIEWS[status as keyof typeof REVIEWS] ?? REVIEWS.Pending

/** The clinic the account has registered already, and how far its review is. */
export default function RegisteredClinic({ clinic }: { clinic: MyClinicResponse }) {
  const review = reviewOf(clinic.status)
  const isApproved = clinic.status === "Approved"
  const badge = <StatusBadge variant={review.variant} label={clinicStatusLabel(clinic.status)} />

  return (
    <DashboardSection
      title="Phòng khám của bạn"
      subtitle="Tài khoản này đã có hồ sơ phòng khám, không cần đăng ký lại."
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="rounded-2xl bg-po-surface-muted/65 p-5 ring-1 ring-po-border/70">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/80">
              <Building2 className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-extrabold text-po-text">{clinic.clinicName}</p>
              <p className="mt-1 text-xs text-po-text-muted">{clinic.address ?? "Chưa có địa chỉ"}</p>
            </div>
            {badge}
          </div>

          <div className="mt-5 grid gap-3 text-sm text-po-text-muted sm:grid-cols-2">
            <Detail label="Email" value={clinic.email ?? "Chưa có"} />
            <Detail label="Điện thoại" value={clinic.phone ?? "Chưa có"} />
            <Detail label="File giấy phép" value={clinic.licenseImageUrl || clinic.hasLicenseFile ? "Đã gửi" : "Chưa có"} />
            <Detail label="Ngày tạo" value={formatDate(clinic.createdAt)} />
          </div>

          {clinic.licenseImageUrl ? <License url={clinic.licenseImageUrl} clinicName={clinic.clinicName} /> : null}

          {clinic.rejectedReason ? (
            <p className="mt-4 rounded-2xl bg-po-danger-soft px-4 py-3 text-sm font-semibold text-po-danger">
              Lý do từ chối: {clinic.rejectedReason}
            </p>
          ) : null}
        </div>

        <aside className="relative overflow-hidden rounded-[26px] bg-white p-5 ring-1 ring-po-border/80">
          <div className="absolute -right-10 -top-10 size-32 rounded-full bg-po-primary-soft/80" />
          <div className="relative">
            <div className="flex items-start justify-between gap-3">
              <span className={cn("grid size-12 place-items-center rounded-2xl ring-1 ring-po-border/70", review.className)}>
                {isApproved ? <CheckCircle2 className="size-5" /> : <FileText className="size-5" />}
              </span>
              {badge}
            </div>

            <h3 className="mt-5 text-lg font-extrabold text-po-text">{review.title}</h3>
            <p className="mt-2 text-sm leading-6 text-po-text-muted">{review.description}</p>

            <div className="mt-5 rounded-2xl bg-po-surface-muted/75 px-4 py-3 ring-1 ring-po-border/60">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-po-text-subtle">Trạng thái xử lý</p>
              <p className="mt-1 text-sm font-semibold text-po-text">{review.hint}</p>
            </div>

            {isApproved ? (
              <Link
                to="/dashboard/clinic"
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white shadow-lg shadow-orange-200/45 transition hover:-translate-y-0.5 hover:bg-po-primary-hover active:translate-y-0"
              >
                Vào dashboard phòng khám
                <ArrowRight className="size-4" />
              </Link>
            ) : null}
          </div>
        </aside>
      </div>
    </DashboardSection>
  )
}

function License({ url, clinicName }: { url: string; clinicName: string }) {
  const isPdf = isPdfUrl(url)

  return (
    <div className="mt-5 rounded-2xl bg-white p-4 ring-1 ring-po-border/70">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold text-po-text">File giấy phép đã gửi</p>
          <p className="mt-1 text-xs text-po-text-muted">Bạn có thể mở lại file đã nộp cho admin.</p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-2xl bg-po-primary-soft px-3 text-xs font-semibold text-po-primary transition hover:bg-po-primary hover:text-white"
        >
          <FileText className="size-3.5" />
          {isPdf ? "Mở PDF" : "Xem ảnh"}
        </a>
      </div>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="mt-3 block overflow-hidden rounded-2xl bg-po-surface-muted ring-1 ring-po-border/70"
      >
        {isPdf ? (
          <span className="flex h-36 flex-col items-center justify-center gap-2 text-po-primary">
            <FileText className="size-8" />
            <span className="text-xs font-semibold">PDF giấy phép phòng khám</span>
          </span>
        ) : (
          <img src={url} alt={`Giấy phép phòng khám ${clinicName}`} className="h-40 w-full object-cover" />
        )}
      </a>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-po-text-subtle">{label}</p>
      <p className="mt-1 font-semibold text-po-text">{value}</p>
    </div>
  )
}
