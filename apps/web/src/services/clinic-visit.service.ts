import { nullIfNotFound } from "@/lib/apiError"
import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type {
  AddPrescriptionItemRequest,
  CreateExaminationRequest,
  ExaminationResponse,
  PrescriptionItemResponse,
  UpdateExaminationRequest,
} from "@/types"

export const getExaminationByAppointmentApi = async (appointmentId: string): Promise<ExaminationResponse | null> => {
  const response = await nullIfNotFound(api.get(`/examinations/by-appointment/${appointmentId}`))
  return response && unwrapResponse<ExaminationResponse>(response)
}

export const createExaminationApi = async (clinicId: string, data: CreateExaminationRequest): Promise<void> => {
  await api.post("/examinations", data, { params: { clinicId } })
}

export const updateExaminationApi = async (
  clinicId: string,
  examinationId: string,
  data: UpdateExaminationRequest,
): Promise<void> => {
  await api.put(`/examinations/${examinationId}`, data, { params: { clinicId } })
}

export const completeExaminationApi = async (clinicId: string, examinationId: string): Promise<void> => {
  await api.post(`/examinations/${examinationId}/complete`, {}, { params: { clinicId } })
}

export const getPrescriptionsApi = async (
  clinicId: string,
  examinationId: string,
): Promise<PrescriptionItemResponse[]> => {
  const response = await api.get(`/examinations/${examinationId}/prescriptions`, { params: { clinicId } })
  return unwrapResponse<PrescriptionItemResponse[]>(response)
}

export const addPrescriptionApi = async (
  clinicId: string,
  examinationId: string,
  data: AddPrescriptionItemRequest,
): Promise<void> => {
  await api.post(`/examinations/${examinationId}/prescriptions`, data, { params: { clinicId } })
}

export const deletePrescriptionApi = async (
  clinicId: string,
  examinationId: string,
  prescriptionId: string,
): Promise<void> => {
  await api.delete(`/examinations/${examinationId}/prescriptions/${prescriptionId}`, { params: { clinicId } })
}
