import { useQuery } from "@tanstack/react-query"
import { Pill, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import QueryState from "@/components/dashboard/clinic/QueryState"
import DashboardSection from "@/components/dashboard/DashboardSection"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import EmptyState from "@/components/ui/EmptyState"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { queryKeys } from "@/lib/queryKeys"
import { deletePrescriptionApi, getPrescriptionsApi } from "@/services/clinic-visit.service"
import type { PrescriptionItemResponse } from "@/types"

import PrescriptionForm from "./PrescriptionForm"

export default function PrescriptionSection({ examinationId }: { examinationId?: string }) {
  return (
    <DashboardSection title="Toa thuốc" subtitle="Kê thuốc và có thể link với kho.">
      {examinationId ? (
        <div className="grid gap-4">
          <PrescriptionForm examinationId={examinationId} />
          <PrescriptionList examinationId={examinationId} />
        </div>
      ) : (
        <EmptyState icon={Pill} title="Chưa có phiếu khám" description="Tạo phiếu khám trước khi kê đơn." />
      )}
    </DashboardSection>
  )
}

function PrescriptionList({ examinationId }: { examinationId: string }) {
  const { clinicId } = useCurrentClinic()
  const [toDelete, setToDelete] = useState<PrescriptionItemResponse | null>(null)
  const prescriptions = useQuery({
    queryKey: queryKeys.clinic(clinicId).examinations.prescriptions(examinationId),
    queryFn: () => getPrescriptionsApi(clinicId, examinationId),
  })
  const deletion = useClinicMutation({
    mutationFn: (prescriptionId: string) => deletePrescriptionApi(clinicId, examinationId, prescriptionId),
    failure: "Không thể xóa thuốc.",
    onSuccess: () => toast.success("Đã xóa thuốc khỏi toa."),
  })

  return (
    <>
      <QueryState query={prescriptions} errorTitle="Chưa tải được toa thuốc">
        {(items) =>
          items.length === 0 ? (
            <EmptyState icon={Pill} title="Chưa có thuốc" description="Thêm thuốc để hóa đơn được lập chính xác hơn." />
          ) : (
            <div className="grid gap-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 rounded-2xl border border-po-border bg-white px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-po-text">{item.medicationName}</p>
                    <p className="mt-1 text-xs text-po-text-muted">{item.dosage} · {item.frequency} · {item.durationDays} ngày</p>
                    {item.instructions ? <p className="mt-1 text-xs text-po-text-subtle">{item.instructions}</p> : null}
                  </div>
                  <button
                    type="button"
                    aria-label={`Xóa ${item.medicationName}`}
                    onClick={() => setToDelete(item)}
                    className="rounded-full p-2 text-po-danger transition hover:bg-po-danger-soft"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )
        }
      </QueryState>
      {toDelete ? (
        <ConfirmDialog
          isOpen
          onClose={() => setToDelete(null)}
          onConfirm={() => deletion.mutate(toDelete.id, { onSettled: () => setToDelete(null) })}
          title="Xóa thuốc khỏi toa"
          description={`Xóa ${toDelete.medicationName} khỏi toa thuốc? Hóa đơn tạo sau đó sẽ không còn tính thuốc này.`}
          confirmLabel="Xóa thuốc"
          variant="danger"
          isLoading={deletion.isPending}
        />
      ) : null}
    </>
  )
}
