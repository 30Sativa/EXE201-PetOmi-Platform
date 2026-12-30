import { Clock, ReceiptText, Wrench } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import ClinicPageHeader from "@/components/dashboard/clinic/ClinicPageHeader"
import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import QueryState from "@/components/dashboard/clinic/QueryState"
import ServiceForm from "@/components/dashboard/clinic/services/ServiceForm"
import ServiceRow from "@/components/dashboard/clinic/services/ServiceRow"
import MetricCard from "@/components/dashboard/MetricCard"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import EmptyState from "@/components/ui/EmptyState"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useClinicPublicProfile, useCurrentClinic } from "@/hooks/useClinicQueries"
import { deleteClinicServiceApi } from "@/services/clinic.service"
import type { ClinicServiceResponse } from "@/types"

export default function ClinicServicesPage() {
  const { clinicId } = useCurrentClinic()
  const profile = useClinicPublicProfile()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<ClinicServiceResponse | null>(null)
  const deletion = useClinicMutation({
    mutationFn: (serviceId: string) => deleteClinicServiceApi(clinicId, serviceId),
    failure: "Không thể xóa dịch vụ.",
    onSuccess: () => toast.success("Đã xóa dịch vụ."),
  })

  const services = profile.data?.services ?? []
  const editing = services.find((service) => service.serviceId === editingId)
  const activeCount = services.filter((service) => service.isActive).length
  const averageMinutes = Math.round(services.reduce((sum, service) => sum + service.durationMins, 0) / (services.length || 1))

  return (
    <div className="grid grid-cols-1 gap-4">
      <ClinicPageHeader
        area="Dịch vụ phòng khám"
        title="Dịch vụ và bảng giá"
        description="Chủ nuôi chọn các dịch vụ này khi đặt lịch, hóa đơn lấy giá từ đây."
      >
        <div className="grid gap-2 sm:grid-cols-2 lg:w-[390px]">
          <MetricCard label="Đang bán" value={profile.data ? `${activeCount}/${services.length}` : "-"} icon={ReceiptText} tone="success" />
          <MetricCard label="Thời lượng TB" value={profile.data ? `${averageMinutes} phút` : "-"} icon={Clock} tone="info" />
        </div>
      </ClinicPageHeader>

      <div className="grid gap-4 xl:h-[calc(100dvh-206px)] xl:min-h-[560px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <ClinicPanel
          title="Danh sách dịch vụ"
          description={`${profile.data ? services.length : "-"} dịch vụ trong bảng giá hiện tại.`}
          action={
            editing ? (
              <p className="rounded-full bg-po-primary-soft px-3 py-1 text-xs font-bold text-po-primary">Đang sửa {editing.serviceName}</p>
            ) : null
          }
        >
          <QueryState query={profile} errorTitle="Chưa tải được dịch vụ">
            {() =>
              services.length === 0 ? (
                <EmptyState icon={Wrench} title="Chưa có dịch vụ" description="Thêm dịch vụ để chủ nuôi có thể chọn khi đặt lịch." className="py-14" />
              ) : (
                <div className="grid gap-3">
                  {services.map((service) => (
                    <ServiceRow
                      key={service.serviceId}
                      service={service}
                      isEditing={service === editing}
                      onEdit={() => setEditingId(service.serviceId)}
                      onDelete={() => setToDelete(service)}
                    />
                  ))}
                </div>
              )
            }
          </QueryState>
        </ClinicPanel>

        <ServiceForm key={editing?.serviceId ?? "new"} service={editing} onDone={() => setEditingId(null)} />
      </div>

      {toDelete ? (
        <ConfirmDialog
          isOpen
          onClose={() => setToDelete(null)}
          onConfirm={() => deletion.mutate(toDelete.serviceId, { onSettled: () => setToDelete(null) })}
          title="Xóa dịch vụ"
          description={`Bạn có chắc muốn xóa dịch vụ ${toDelete.serviceName}? Dịch vụ này sẽ không còn dùng cho booking và hóa đơn mới.`}
          confirmLabel="Xóa dịch vụ"
          variant="danger"
          isLoading={deletion.isPending}
        />
      ) : null}
    </div>
  )
}
