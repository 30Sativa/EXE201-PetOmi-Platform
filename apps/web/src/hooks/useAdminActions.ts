import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getErrorMessage } from "@/lib/apiError"
import { queryKeys } from "@/lib/queryKeys"
import {
  approveClinicApi,
  assignAdminRoleApi,
  rejectClinicApi,
  revokeAdminRoleApi,
  toggleUserStatusApi,
} from "@/services/admin.service"

/**
 * What an admin does with a user or a clinic changes the lists, the alerts, the numbers and the audit log, so all of
 * them are loaded again. Also after a refusal: then somebody else was faster and the screen is outdated.
 */
function useAdminAction<Input, Output>(send: (input: Input) => Promise<Output>, done: string, failed: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: send,
    onSuccess: () => toast.success(done),
    onError: (error) => toast.error(getErrorMessage(error, failed)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
  })
}

export const useApproveClinic = () =>
  useAdminAction(approveClinicApi, "Đã duyệt phòng khám.", "Không duyệt được phòng khám.")

export const useRejectClinic = () =>
  useAdminAction(
    ({ clinicId, reason }: { clinicId: string; reason: string }) => rejectClinicApi(clinicId, reason),
    "Đã từ chối phòng khám.",
    "Không từ chối được phòng khám.",
  )

export const useSetUserActive = () =>
  useAdminAction(
    ({ userId, isActive }: { userId: string; isActive: boolean }) => toggleUserStatusApi(userId, isActive),
    "Đã cập nhật trạng thái tài khoản.",
    "Không cập nhật được trạng thái tài khoản.",
  )

export const useAssignAdmin = () =>
  useAdminAction(assignAdminRoleApi, "Đã gán quyền Admin.", "Không gán được quyền Admin.")

export const useRevokeAdmin = () =>
  useAdminAction(revokeAdminRoleApi, "Đã thu hồi quyền Admin.", "Không thu hồi được quyền Admin.")
