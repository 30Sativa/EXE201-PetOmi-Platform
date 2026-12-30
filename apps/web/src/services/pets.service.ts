import { nullIfNotFound } from "@/lib/apiError"
import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type {
  CreatePetHealthProfileRequest,
  CreatePetMedicalRecordRequest,
  CreatePetPhotoRequest,
  CreatePetRequest,
  CreatePetWeightLogRequest,
  GrantPetAccessRequest,
  PetHealthProfileResponse,
  PetActivityResponse,
  PetTimelineResponse,
  PetMedicalRecordResponse,
  PetPhotoResponse,
  PetResponse,
  PetUserAccessResponse,
  PetWeightLogResponse,
  SetPetAvatarRequest,
  UpdatePetHealthProfileRequest,
  UpdatePetMedicalRecordRequest,
  UpdatePetRequest,
} from "@/types"

// ==================== PETS ====================

export const getPetsApi = async (): Promise<PetResponse[]> => {
  const response = await api.get("/pets")
  return unwrapResponse<PetResponse[]>(response)
}

export const getPetByIdApi = async (petId: string): Promise<PetResponse> => {
  const response = await api.get(`/pets/${petId}`)
  return unwrapResponse<PetResponse>(response)
}

export const createPetApi = async (
  data: CreatePetRequest,
): Promise<PetResponse> => {
  const response = await api.post("/pets", data)
  return unwrapResponse<PetResponse>(response)
}

export const updatePetApi = async (
  petId: string,
  data: UpdatePetRequest,
): Promise<PetResponse> => {
  const response = await api.put(`/pets/${petId}`, data)
  return unwrapResponse<PetResponse>(response)
}

export const deletePetApi = async (petId: string): Promise<void> => {
  await api.delete(`/pets/${petId}`)
}

/** What was done to the pet at clinics, the latest first. */
export const getPetExaminationsApi = async (petId: string): Promise<PetActivityResponse[]> => {
  const response = await api.get(`/pets/${petId}/timeline`, {
    params: { page: 1, pageSize: 1000, activityType: "ClinicExamination" },
  })
  return unwrapResponse<PetTimelineResponse>(response).activities
}

// ==================== PET HEALTH PROFILE ====================

/** Null for a pet that has none yet. */
export const getPetHealthProfileApi = async (
  petId: string,
): Promise<PetHealthProfileResponse | null> => {
  const response = await nullIfNotFound(api.get(`/pets/${petId}/health-profile`))
  return response && unwrapResponse<PetHealthProfileResponse>(response)
}

export const createPetHealthProfileApi = async (
  petId: string,
  data: CreatePetHealthProfileRequest,
): Promise<PetHealthProfileResponse> => {
  const response = await api.post(`/pets/${petId}/health-profile`, data)
  return unwrapResponse<PetHealthProfileResponse>(response)
}

export const updatePetHealthProfileApi = async (
  petId: string,
  data: UpdatePetHealthProfileRequest,
): Promise<PetHealthProfileResponse> => {
  const response = await api.put(`/pets/${petId}/health-profile`, data)
  return unwrapResponse<PetHealthProfileResponse>(response)
}

// ==================== PET WEIGHT LOGS ====================

export const getPetWeightLogsApi = async (
  petId: string,
): Promise<PetWeightLogResponse[]> => {
  const response = await api.get(`/pets/${petId}/weight-logs`)
  return unwrapResponse<PetWeightLogResponse[]>(response)
}

export const createPetWeightLogApi = async (
  petId: string,
  data: CreatePetWeightLogRequest,
): Promise<PetWeightLogResponse> => {
  const response = await api.post(`/pets/${petId}/weight-logs`, data)
  return unwrapResponse<PetWeightLogResponse>(response)
}

// ==================== PET MEDICAL RECORDS ====================

export const getPetMedicalRecordsApi = async (
  petId: string,
): Promise<PetMedicalRecordResponse[]> => {
  const response = await api.get(`/pets/${petId}/medical-records`)
  return unwrapResponse<PetMedicalRecordResponse[]>(response)
}

export const createPetMedicalRecordApi = async (
  petId: string,
  data: CreatePetMedicalRecordRequest,
): Promise<PetMedicalRecordResponse> => {
  const response = await api.post(`/pets/${petId}/medical-records`, data)
  return unwrapResponse<PetMedicalRecordResponse>(response)
}

export const updatePetMedicalRecordApi = async (
  petId: string,
  medicalRecordId: string,
  data: UpdatePetMedicalRecordRequest,
): Promise<PetMedicalRecordResponse> => {
  const response = await api.put(
    `/pets/${petId}/medical-records/${medicalRecordId}`,
    data,
  )
  return unwrapResponse<PetMedicalRecordResponse>(response)
}

// ==================== PET PHOTOS ====================

export const getPetPhotosApi = async (
  petId: string,
): Promise<PetPhotoResponse[]> => {
  const response = await api.get(`/pets/${petId}/photos`)
  return unwrapResponse<PetPhotoResponse[]>(response)
}

export const createPetPhotoApi = async (
  petId: string,
  data: CreatePetPhotoRequest,
): Promise<PetPhotoResponse> => {
  const response = await api.post(`/pets/${petId}/photos`, data)
  return unwrapResponse<PetPhotoResponse>(response)
}

export const setPetAvatarApi = async (
  petId: string,
  data: SetPetAvatarRequest,
): Promise<PetPhotoResponse> => {
  const response = await api.patch(`/pets/${petId}/avatar`, data)
  return unwrapResponse<PetPhotoResponse>(response)
}

// ==================== PET ACCESS (SHARING) ====================

export const getPetAccessApi = async (
  petId: string,
): Promise<PetUserAccessResponse[]> => {
  const response = await api.get(`/pets/${petId}/access`)
  return unwrapResponse<PetUserAccessResponse[]>(response)
}

export const sharePetAccessApi = async (
  petId: string,
  data: GrantPetAccessRequest,
): Promise<PetUserAccessResponse> => {
  const response = await api.post(`/pets/${petId}/access`, data)
  return unwrapResponse<PetUserAccessResponse>(response)
}

export const revokePetAccessApi = async (
  petId: string,
  accessId: string,
): Promise<void> => {
  await api.delete(`/pets/${petId}/access/${accessId}`)
}
