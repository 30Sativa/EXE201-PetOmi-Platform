import { useState } from "react"
import { toast } from "sonner"

import DialogActions from "@/components/dashboard/clinic/DialogActions"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import { TextAreaField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import {
  cancelAppointmentApi,
  checkInAppointmentApi,
  completeAppointmentApi,
  confirmAppointmentApi,
  noShowAppointmentApi,
  rejectAppointmentApi,
} from "@/services/clinic-appointments.service"

const ACTIONS = {
  confirm: {
    title: "Xác nhận lịch hẹn",
    description: "Lịch sẽ chuyển sang trạng thái đã xác nhận.",
    confirmLabel: "Xác nhận",
    success: "Đã xác nhận lịch hẹn.",
  },
  reject: {
    title: "Từ chối lịch hẹn",
    description: "Chủ nuôi sẽ thấy lý do từ chối.",
    confirmLabel: "Từ chối",
    success: "Đã từ chối lịch hẹn.",
  },
  "check-in": {
    title: "Check-in lịch hẹn",
    description: "Xác nhận pet đã đến phòng khám.",
    confirmLabel: "Check-in",
    success: "Đã check-in thành công.",
  },
  complete: {
    title: "Hoàn thành lịch hẹn",
    description: "Chỉ dùng khi ca khám đã hoàn tất.",
    confirmLabel: "Hoàn thành",
    success: "Đã hoàn thành lịch hẹn.",
  },
  "no-show": {
    title: "Đánh dấu không đến",
    description: "Lịch sẽ được ghi nhận là chủ nuôi không đến.",
    confirmLabel: "Đánh dấu",
    success: "Đã đánh dấu không đến.",
  },
  cancel: {
    title: "Hủy lịch hẹn",
    description: "Lịch sẽ bị hủy bởi phòng khám.",
    confirmLabel: "Hủy lịch",
    success: "Đã hủy lịch hẹn.",
  },
}

export type AppointmentAction = keyof typeof ACTIONS

interface AppointmentActionDialogProps {
  appointmentId: string
  action: AppointmentAction
  onClose: () => void
}

export default function AppointmentActionDialog({ appointmentId, action, onClose }: AppointmentActionDialogProps) {
  const { clinicId } = useCurrentClinic()
  const [reason, setReason] = useState("")
  const { title, description, confirmLabel, success } = ACTIONS[action]

  const send = () => {
    switch (action) {
      case "confirm":
        return confirmAppointmentApi(appointmentId)
      case "reject":
        return rejectAppointmentApi(appointmentId, reason.trim())
      case "check-in":
        return checkInAppointmentApi(clinicId, appointmentId)
      case "complete":
        return completeAppointmentApi(appointmentId)
      case "no-show":
        return noShowAppointmentApi(appointmentId)
      case "cancel":
        return cancelAppointmentApi(appointmentId, reason.trim())
    }
  }

  const mutation = useClinicMutation({
    mutationFn: send,
    failure: "Không thể cập nhật lịch hẹn.",
    onSuccess: () => {
      toast.success(success)
      onClose()
    },
    onOutdated: onClose,
  })

  if (action !== "reject" && action !== "cancel") {
    return (
      <ConfirmDialog
        isOpen
        onClose={onClose}
        onConfirm={() => mutation.mutate()}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        variant={action === "no-show" ? "danger" : "primary"}
        isLoading={mutation.isPending}
      />
    )
  }

  return (
    <Modal title={title} description={description} isBusy={mutation.isPending} onClose={onClose} className="w-[min(440px,100%)]">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          mutation.mutate()
        }}
      >
        <TextAreaField
          label="Lý do"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Lý do được lưu lại và gửi cho chủ nuôi"
        />
        <DialogActions
          submitLabel={confirmLabel}
          isBusy={mutation.isPending}
          isDisabled={!reason.trim()}
          isDanger
          onCancel={onClose}
        />
      </form>
    </Modal>
  )
}
