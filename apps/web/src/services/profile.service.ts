import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type { CompleteProfileForm } from "@/schemas/profile.schema"
import type { CompleteProfileResponse, ProfileResponse, UpdateProfileRequest } from "@/types"

export const completeProfileApi = async (
  data: CompleteProfileForm,
): Promise<CompleteProfileResponse> => {
  const response = await api.post("/profile/complete", data)
  return unwrapResponse<CompleteProfileResponse>(response)
}

export const getProfileApi = async (): Promise<ProfileResponse> => {
  const response = await api.get("/profile")
  return unwrapResponse<ProfileResponse>(response)
}

export const updateProfileApi = async (
  data: UpdateProfileRequest,
): Promise<ProfileResponse> => {
  const response = await api.put("/profile", data)
  return unwrapResponse<ProfileResponse>(response)
}
