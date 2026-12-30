import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { getErrorMessage, isOutdated } from "@/lib/apiError"
import { queryKeys } from "@/lib/queryKeys"

interface ClinicMutation<Input, Result> {
  mutationFn: (input: Input) => Promise<Result>
  /** What to say when the API gives no reason. */
  failure: string
  onSuccess?: (result: Result, input: Input) => void
  /** Somebody else was faster. For dialogs whose question has no meaning any more. */
  onOutdated?: () => void
}

/**
 * Changes something of the clinic and loads everything again that is on the screen, whether it worked or not.
 * One change shows in several places: a payment also completes the appointment and takes medicine from the stock.
 */
export function useClinicMutation<Input = void, Result = void>({ mutationFn, failure, onSuccess, onOutdated }: ClinicMutation<Input, Result>) {
  const queryClient = useQueryClient()
  const { clinicId } = useCurrentClinic()

  return useMutation({
    mutationFn,
    onSuccess,
    onError: (error) => {
      toast.error(getErrorMessage(error, failure))
      if (isOutdated(error)) onOutdated?.()
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.clinic(clinicId).all }),
  })
}
