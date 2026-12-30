import ConfirmDialog from "@/components/ui/ConfirmDialog"
import RejectDialog from "@/components/ui/RejectDialog"
import { useApproveClinic, useRejectClinic } from "@/hooks/useAdminActions"
import { isOutdated } from "@/lib/apiError"
import type { ClinicListItemResponse } from "@/types"

interface ClinicDialogProps {
  clinic: ClinicListItemResponse
  onClose: () => void
}

export function ApproveClinicDialog({ clinic, onClose }: ClinicDialogProps) {
  const approveClinic = useApproveClinic()

  return (
    <ConfirmDialog
      isOpen
      onClose={onClose}
      onConfirm={() => approveClinic.mutate(clinic.clinicId, { onSettled: onClose })}
      title="Duyệt phòng khám?"
      description={`Bạn chắc chắn muốn duyệt phòng khám "${clinic.clinicName}"? Phòng khám sẽ được phép hoạt động trên hệ thống.`}
      confirmLabel="Duyệt"
      isLoading={approveClinic.isPending}
    />
  )
}

export function RejectClinicDialog({ clinic, onClose }: ClinicDialogProps) {
  const rejectClinic = useRejectClinic()

  const reject = (reason: string) =>
    rejectClinic.mutate(
      { clinicId: clinic.clinicId, reason },
      {
        onSuccess: onClose,
        // Somebody else has reviewed the clinic. After any other failure the reason stays, to try again.
        onError: (error) => isOutdated(error) && onClose(),
      },
    )

  return (
    <RejectDialog
      onClose={onClose}
      onConfirm={reject}
      title="Từ chối phòng khám?"
      description={`Bạn muốn từ chối phòng khám "${clinic.clinicName}".`}
      isBusy={rejectClinic.isPending}
    />
  )
}
