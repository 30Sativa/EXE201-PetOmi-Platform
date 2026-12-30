import { useMutation } from "@tanstack/react-query"

import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { getClinicPetHealthOverviewApi, resolveClinicPetHealthShareApi } from "@/services/pet-health-share.service"

type OverviewRequest = { petId: string } | { shareCode: string }

/**
 * Opens the health overview of one pet. It is a mutation because a share code may be good for one use only, and
 * because the overview of the previous pet is gone as soon as the next one is asked for.
 */
export function usePetOverview() {
  const { clinicId } = useCurrentClinic()

  return useMutation({
    mutationFn: async (request: OverviewRequest) => {
      if ("petId" in request) return getClinicPetHealthOverviewApi(clinicId, request.petId)

      const { petId } = await resolveClinicPetHealthShareApi(clinicId, request)
      return getClinicPetHealthOverviewApi(clinicId, petId, request)
    },
  })
}

export type PetOverviewMutation = ReturnType<typeof usePetOverview>
