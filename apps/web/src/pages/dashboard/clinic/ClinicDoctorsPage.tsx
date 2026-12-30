import { useQuery } from "@tanstack/react-query"
import { CalendarClock, Stethoscope, UserCheck, Users } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import ClinicPageHeader from "@/components/dashboard/clinic/ClinicPageHeader"
import ClinicPanel from "@/components/dashboard/clinic/ClinicPanel"
import QueryState from "@/components/dashboard/clinic/QueryState"
import AddStaffForm from "@/components/dashboard/clinic/staff/AddStaffForm"
import ShiftPlanner from "@/components/dashboard/clinic/staff/ShiftPlanner"
import StaffRow from "@/components/dashboard/clinic/staff/StaffRow"
import MetricCard from "@/components/dashboard/MetricCard"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import EmptyState from "@/components/ui/EmptyState"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useClinicStaff, useCurrentClinic } from "@/hooks/useClinicQueries"
import { queryKeys } from "@/lib/queryKeys"
import { deactivateClinicStaffApi, getClinicScheduleApi, updateClinicStaffRoleApi } from "@/services/clinic.service"
import type { AssignableStaffRole, ClinicDoctorListItemResponse } from "@/types"

export default function ClinicDoctorsPage() {
  const { clinicId } = useCurrentClinic()
  const staffQuery = useClinicStaff()
  const scheduleQuery = useQuery({ queryKey: queryKeys.clinic(clinicId).schedule, queryFn: () => getClinicScheduleApi(clinicId) })
  const [selectedId, setSelectedId] = useState("")
  const [toDeactivate, setToDeactivate] = useState<ClinicDoctorListItemResponse | null>(null)

  const roleChange = useClinicMutation({
    mutationFn: ({ vetClinicId, role }: { vetClinicId: string; role: AssignableStaffRole }) =>
      updateClinicStaffRoleApi(clinicId, vetClinicId, role),
    failure: "Không thể cập nhật vai trò.",
    onSuccess: () => toast.success("Đã cập nhật vai trò."),
  })
  const deactivation = useClinicMutation({
    mutationFn: (vetClinicId: string) =>
      deactivateClinicStaffApi(clinicId, vetClinicId, "Xóa khỏi phòng khám từ trang quản lý nhân sự"),
    failure: "Không thể xóa nhân sự.",
    onSuccess: () => toast.success("Đã xóa nhân sự khỏi phòng khám."),
  })

  const staff = staffQuery.data ?? []
  const selected = staff.find((member) => member.vetClinicId === selectedId)
  const shiftsOf = (vetClinicId: string) => scheduleQuery.data?.filter((shift) => shift.vetClinicId === vetClinicId)
  const staffCount = staffQuery.data?.length ?? "-"

  return (
    <div className="grid grid-cols-1 gap-4">
      <ClinicPageHeader
        area="Nhân sự phòng khám"
        title="Nhân sự, vai trò và lịch trực"
        description="Chủ phòng khám thêm, đổi vai trò hoặc xóa nhân sự tại đây. Thu ngân là vai trò riêng cho hóa đơn và đối soát."
      >
        <div className="grid gap-2 sm:grid-cols-3 lg:w-[470px]">
          <MetricCard label="Nhân sự hoạt động" value={String(staffCount)} icon={Users} tone="info" />
          <MetricCard label="Ca trực" value={String(scheduleQuery.data?.length ?? "-")} icon={CalendarClock} tone="success" />
          <MetricCard label="Đang chọn" value={selected ? "1" : "0"} icon={UserCheck} tone="warning" />
        </div>
      </ClinicPageHeader>

      <div className="grid gap-4 xl:h-[calc(100dvh-206px)] xl:min-h-[600px] xl:grid-cols-[minmax(0,1fr)_360px]">
        <ClinicPanel
          title="Danh sách nhân sự"
          description={`${staffCount} nhân sự đang hoạt động trong phòng khám.`}
          action={
            selected ? (
              <p className="rounded-full bg-po-primary-soft px-3 py-1 text-xs font-bold text-po-primary">Đang chọn {selected.fullName}</p>
            ) : null
          }
        >
          <QueryState query={staffQuery} errorTitle="Chưa tải được nhân sự">
            {(members) =>
              members.length === 0 ? (
                <EmptyState icon={Stethoscope} title="Chưa có nhân sự" description="Thêm bác sĩ, phụ tá hoặc thu ngân để vận hành phòng khám." className="py-14" />
              ) : (
                <div className="grid gap-3">
                  {members.map((member) => (
                    <StaffRow
                      key={member.vetClinicId}
                      member={member}
                      shifts={shiftsOf(member.vetClinicId)}
                      isSelected={member === selected}
                      isBusy={roleChange.isPending || deactivation.isPending}
                      onSelect={() => setSelectedId(member.vetClinicId)}
                      onChangeRole={(role) => roleChange.mutate({ vetClinicId: member.vetClinicId, role })}
                      onDeactivate={() => setToDeactivate(member)}
                    />
                  ))}
                </div>
              )
            }
          </QueryState>
        </ClinicPanel>

        <aside className="grid min-h-0 gap-4 xl:grid-rows-[auto_minmax(0,1fr)]">
          <AddStaffForm />
          <ClinicPanel
            title="Lịch trực"
            description={selected ? `Thêm ca cho ${selected.fullName}.` : "Chọn bác sĩ ở danh sách bên trái."}
          >
            <QueryState query={scheduleQuery} errorTitle="Chưa tải được lịch trực">
              {() => <ShiftPlanner staff={staff} shifts={shiftsOf(selectedId) ?? []} selected={selected} onSelect={setSelectedId} />}
            </QueryState>
          </ClinicPanel>
        </aside>
      </div>

      {toDeactivate ? (
        <ConfirmDialog
          isOpen
          onClose={() => setToDeactivate(null)}
          onConfirm={() => deactivation.mutate(toDeactivate.vetClinicId, { onSettled: () => setToDeactivate(null) })}
          title="Xóa nhân sự khỏi phòng khám"
          description={`Bạn có chắc muốn xóa ${toDeactivate.fullName} khỏi phòng khám? Người này sẽ mất quyền thao tác trong phòng khám.`}
          confirmLabel="Xóa nhân sự"
          variant="danger"
          isLoading={deactivation.isPending}
        />
      ) : null}
    </div>
  )
}
