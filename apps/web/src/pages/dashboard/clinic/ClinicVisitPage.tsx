import { ArrowLeft } from "lucide-react"
import { Link, useParams } from "react-router-dom"

import QueryState from "@/components/dashboard/clinic/QueryState"
import ExaminationForm from "@/components/dashboard/clinic/visit/ExaminationForm"
import PrescriptionSection from "@/components/dashboard/clinic/visit/PrescriptionSection"
import VisitInvoice from "@/components/dashboard/clinic/visit/VisitInvoice"
import DashboardSection from "@/components/dashboard/DashboardSection"
import StatusBadge from "@/components/ui/StatusBadge"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { useExamination } from "@/hooks/useExamination"
import { examinationStatusLabel } from "@/lib/clinicDisplay"
import { CLINIC_PERMISSIONS, hasClinicPermission } from "@/lib/clinicPermissions"
import { formatShortId } from "@/lib/format"

export default function ClinicVisitPage() {
  const { appointmentId = "" } = useParams()
  const canInvoice = hasClinicPermission(useCurrentClinic(), CLINIC_PERMISSIONS.MANAGE_INVOICE)
  const examinationQuery = useExamination(appointmentId)

  return (
    <div className="grid grid-cols-1 gap-6">
      <QueryState query={examinationQuery} errorTitle="Chưa tải được phiếu khám">
        {(examination) => (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Link
                  to="/dashboard/clinic/appointments"
                  className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-semibold text-po-text-muted ring-1 ring-po-border/80 transition hover:bg-po-surface-muted"
                >
                  <ArrowLeft className="size-3.5" />
                  Quay lại lịch hẹn
                </Link>
                <h2 className="mt-3 text-xl font-extrabold text-po-text">Phiếu khám {formatShortId(appointmentId)}</h2>
                <p className="mt-1 text-sm text-po-text-muted">SOAP, toa thuốc, hóa đơn và thanh toán trong một màn hình.</p>
              </div>
              {examination ? (
                <StatusBadge variant={examination.status === "Completed" ? "success" : "info"} label={examinationStatusLabel(examination.status)} />
              ) : (
                <StatusBadge variant="warning" label="Chưa có phiếu" />
              )}
            </div>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
              <ExaminationForm
                key={`${examination?.id}-${examination?.status}`}
                appointmentId={appointmentId}
                examination={examination}
              />
              <div className="grid gap-6">
                <PrescriptionSection examinationId={examination?.id} />
                <DashboardSection title="Hóa đơn" subtitle="Tạo hóa đơn từ dịch vụ và toa thuốc, sau đó thu tiền hoặc tạo QR SePay.">
                  {canInvoice ? (
                    <VisitInvoice appointmentId={appointmentId} />
                  ) : (
                    <p className="text-sm font-semibold text-po-text-muted">Thu ngân lập hóa đơn và thu tiền cho ca khám này.</p>
                  )}
                </DashboardSection>
              </div>
            </div>
          </>
        )}
      </QueryState>
    </div>
  )
}
