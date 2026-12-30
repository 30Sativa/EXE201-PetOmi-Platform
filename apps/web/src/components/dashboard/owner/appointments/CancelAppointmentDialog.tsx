import { toast } from "sonner"

import ConfirmDialog from "@/components/ui/ConfirmDialog"
import { useAppointmentChanges } from "@/hooks/useOwnerAppointments"
import { getErrorMessage } from "@/lib/apiError"

interface CancelAppointmentDialogProps {
  appointmentId: string
  petName: string
  onClose: () => void
}

export default function CancelAppointmentDialog({ appointmentId, petName, onClose }: CancelAppointmentDialogProps) {
  const { cancel } = useAppointmentChanges()

  return (
    <ConfirmDialog
      isOpen
      onClose={onClose}
      onConfirm={() =>
        cancel.mutate(appointmentId, {
          onSuccess: () => toast.success("Đã hủy lịch hẹn."),
          onError: (error) => toast.error(getErrorMessage(error)),
          onSettled: onClose,
        })
      }
      title="Hủy lịch hẹn"
      description={`Bạn có chắc muốn hủy lịch hẹn của ${petName}?`}
      confirmLabel="Hủy lịch hẹn"
      variant="danger"
      isLoading={cancel.isPending}
    />
  )
}
