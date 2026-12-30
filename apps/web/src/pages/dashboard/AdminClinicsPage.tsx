import { useState } from "react"
import { AlertCircle, BadgeCheck, CheckCircle2, XCircle } from "lucide-react"

import AdminPagedList from "@/components/dashboard/admin/AdminPagedList"
import AdminTabs, { type AdminTab } from "@/components/dashboard/admin/AdminTabs"
import ClinicCard from "@/components/dashboard/admin/clinics/ClinicCard"
import ClinicCells from "@/components/dashboard/admin/clinics/ClinicCells"
import ClinicDetailModal from "@/components/dashboard/admin/clinics/ClinicDetailModal"
import { ApproveClinicDialog, RejectClinicDialog } from "@/components/dashboard/admin/clinics/ClinicReviewDialogs"
import LicenseModal from "@/components/dashboard/admin/clinics/LicenseModal"
import AdminPageHeader from "@/components/dashboard/AdminPageHeader"
import { usePagedList, useTotalRecords } from "@/hooks/usePagedList"
import { queryKeys } from "@/lib/queryKeys"
import { getAdminClinicsApi } from "@/services/admin.service"
import type { ClinicListItemResponse } from "@/types"

type StatusFilter = "Pending" | "Approved" | "Rejected"

const STATUS_TABS: AdminTab<StatusFilter>[] = [
  { value: "Pending", label: "Chờ duyệt", className: "text-po-warning" },
  { value: "Approved", label: "Đã duyệt", className: "text-po-success" },
  { value: "Rejected", label: "Từ chối", className: "text-po-danger" },
]

const EMPTY_LISTS: Record<StatusFilter, { title: string; description: string }> = {
  Pending: { title: "Không có phòng khám nào chờ duyệt", description: "Tất cả phòng khám đã được xử lý." },
  Approved: { title: "Không có phòng khám nào đã duyệt", description: "Thử chọn trạng thái khác." },
  Rejected: { title: "Không có phòng khám nào bị từ chối", description: "Thử chọn trạng thái khác." },
}

const clinics = { keyOf: queryKeys.admin.clinics.list, load: getAdminClinicsApi }

export default function AdminClinicsPage() {
  const [status, setStatus] = useState<StatusFilter>("Pending")
  const [detail, setDetail] = useState<ClinicListItemResponse | null>(null)
  const [license, setLicense] = useState<ClinicListItemResponse | null>(null)
  const [approving, setApproving] = useState<ClinicListItemResponse | null>(null)
  const [rejecting, setRejecting] = useState<ClinicListItemResponse | null>(null)

  const list = usePagedList({ ...clinics, filters: { status } })
  const pending = useTotalRecords({ ...clinics, filters: { status: "Pending" } })
  const approved = useTotalRecords({ ...clinics, filters: { status: "Approved" } })
  const rejected = useTotalRecords({ ...clinics, filters: { status: "Rejected" } })

  const actionsFor = (clinic: ClinicListItemResponse) => ({
    onDetail: () => setDetail(clinic),
    onLicense: () => setLicense(clinic),
    onApprove: () => setApproving(clinic),
    onReject: () => setRejecting(clinic),
  })

  return (
    <div className="grid grid-cols-1 gap-5">
      <AdminPageHeader
        kicker="Quản lý duyệt phòng khám"
        title="Duyệt phòng khám"
        description="Xem xét hồ sơ đăng ký, giấy phép và trạng thái xử lý của phòng khám."
        icon={BadgeCheck}
        metrics={[
          { label: "Chờ duyệt", value: pending, icon: AlertCircle, tone: "warning" },
          { label: "Đã duyệt", value: approved, icon: CheckCircle2, tone: "success" },
          { label: "Từ chối", value: rejected, icon: XCircle, tone: "danger" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <AdminTabs label="Trạng thái" tabs={STATUS_TABS} value={status} onChange={setStatus} />
      </div>

      <AdminPagedList
        list={list}
        itemKey={(clinic) => clinic.clinicId}
        tableClassName="min-w-[1040px]"
        columns={[
          { label: "Phòng khám" },
          { label: "Liên hệ", className: "w-[170px]" },
          { label: "Giấy phép", className: "w-[130px]" },
          { label: "Trạng thái", className: "w-[130px]" },
          { label: "Ngày đăng ký", className: "w-[120px]" },
          { label: "Hành động", className: "w-[230px]" },
        ]}
        renderCells={(clinic) => <ClinicCells clinic={clinic} {...actionsFor(clinic)} />}
        renderCard={(clinic) => <ClinicCard clinic={clinic} {...actionsFor(clinic)} />}
        empty={{ icon: BadgeCheck, ...EMPTY_LISTS[status] }}
      />

      {/* The licence covers the details and gives way to them again when it is closed. */}
      {license?.licenseImageUrl ? (
        <LicenseModal clinicName={license.clinicName} url={license.licenseImageUrl} onClose={() => setLicense(null)} />
      ) : detail ? (
        <ClinicDetailModal clinic={detail} onClose={() => setDetail(null)} onLicense={() => setLicense(detail)} />
      ) : null}
      {approving ? <ApproveClinicDialog clinic={approving} onClose={() => setApproving(null)} /> : null}
      {rejecting ? <RejectClinicDialog clinic={rejecting} onClose={() => setRejecting(null)} /> : null}
    </div>
  )
}
