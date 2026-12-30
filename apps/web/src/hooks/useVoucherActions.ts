import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { getErrorMessage } from "@/lib/apiError"
import { queryKeys } from "@/lib/queryKeys"
import {
  createAdminChatSubscriptionVoucherApi,
  deleteAdminChatSubscriptionVoucherApi,
  toggleAdminChatSubscriptionVoucherApi,
  updateAdminChatSubscriptionVoucherApi,
} from "@/services/chat-subscription.service"
import type { ChatSubscriptionVoucherRequest } from "@/types"

function useVoucherAction<Input, Output>(send: (input: Input) => Promise<Output>, done: string, failed: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: send,
    onSuccess: () => toast.success(done),
    onError: (error) => toast.error(getErrorMessage(error, failed)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.admin.chatVouchers }),
  })
}

export const useCreateVoucher = () =>
  useVoucherAction(createAdminChatSubscriptionVoucherApi, "Đã tạo voucher.", "Không tạo được voucher.")

export const useUpdateVoucher = () =>
  useVoucherAction(
    ({ voucherId, request }: { voucherId: string; request: ChatSubscriptionVoucherRequest }) =>
      updateAdminChatSubscriptionVoucherApi(voucherId, request),
    "Đã cập nhật voucher.",
    "Không lưu được voucher.",
  )

export const useToggleVoucher = () =>
  useVoucherAction(
    ({ voucherId, isActive }: { voucherId: string; isActive: boolean }) =>
      toggleAdminChatSubscriptionVoucherApi(voucherId, isActive),
    "Đã cập nhật trạng thái voucher.",
    "Không cập nhật được voucher.",
  )

export const useDeleteVoucher = () =>
  useVoucherAction(deleteAdminChatSubscriptionVoucherApi, "Đã xóa voucher.", "Không xóa được voucher.")
