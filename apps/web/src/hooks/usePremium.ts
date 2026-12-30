import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { queryKeys } from "@/lib/queryKeys"
import {
  createChatSubscriptionPaymentApi,
  getChatSubscriptionPaymentStatusApi,
  getChatSubscriptionStatusApi,
} from "@/services/chat-subscription.service"
import { getPromotionOffersApi } from "@/services/promotion.service"
import type { ChatSubscriptionPaymentResponse } from "@/types"

/** The plan and the usage belong to the account, not to one pet. */
export const usePremiumStatus = () =>
  useQuery({ queryKey: queryKeys.premium.status, queryFn: getChatSubscriptionStatusApi, staleTime: 30_000 })

export const usePromotionOffers = () =>
  useQuery({ queryKey: queryKeys.premium.promotions, queryFn: getPromotionOffersApi, staleTime: 60_000 })

export const isPaid = (payment: ChatSubscriptionPaymentResponse) => payment.status.toLowerCase() === "paid"

/** A voucher may cover the whole price: then the payment comes back already paid. */
export function useCreatePremiumPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (voucherCode?: string | null) =>
      createChatSubscriptionPaymentApi({ planCode: "premium", voucherCode: voucherCode || undefined }),
    onSuccess: (payment) => {
      if (isPaid(payment)) void queryClient.invalidateQueries({ queryKey: queryKeys.premium.all })
    },
  })
}

/** Asks every few seconds whether the transfer has arrived, as long as it is waited for. */
export const usePremiumPayment = (payment: ChatSubscriptionPaymentResponse) =>
  useQuery({
    queryKey: queryKeys.premium.payment(payment.paymentId),
    queryFn: () => getChatSubscriptionPaymentStatusApi(payment.paymentId),
    initialData: payment,
    refetchInterval: ({ state }) => (state.data?.status.toLowerCase() === "pending" ? 5_000 : false),
  })
