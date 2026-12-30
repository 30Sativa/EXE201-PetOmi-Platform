import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type { AppointmentListItemResponse, CreateGuestWalkInIntakeRequest, PagedData } from "@/types"

export interface ClinicAppointmentFilters {
  status?: string
  date?: string
  search?: string
  page: number
  pageSize: number
}

export const getClinicAppointmentsApi = async (
  clinicId: string,
  filters: ClinicAppointmentFilters,
): Promise<PagedData<AppointmentListItemResponse>> => {
  const response = await api.get("/appointments", { params: { clinicId, ...filters } })
  return unwrapResponse<PagedData<AppointmentListItemResponse>>(response)
}

export const confirmAppointmentApi = async (appointmentId: string): Promise<void> => {
  await api.post(`/appointments/${appointmentId}/confirm`, {})
}

export const rejectAppointmentApi = async (appointmentId: string, reason: string): Promise<void> => {
  await api.post(`/appointments/${appointmentId}/reject`, { reason })
}

export const completeAppointmentApi = async (appointmentId: string): Promise<void> => {
  await api.post(`/appointments/${appointmentId}/complete`, {})
}

export const noShowAppointmentApi = async (appointmentId: string): Promise<void> => {
  await api.post(`/appointments/${appointmentId}/no-show`, {})
}

export const cancelAppointmentApi = async (appointmentId: string, reason: string): Promise<void> => {
  await api.post(`/appointments/${appointmentId}/cancel`, { reason })
}

export const checkInAppointmentApi = async (clinicId: string, appointmentId: string): Promise<void> => {
  await api.post(`/appointments/${appointmentId}/checkin`, {}, { params: { clinicId } })
}

export const createEmergencyAppointmentApi = async (data: {
  clinicId: string
  petId: string
  appointmentDate: string
  startTime: string
  endTime: string
  notes: string | null
}): Promise<void> => {
  await api.post("/appointments/emergency", data)
}

export const createGuestWalkInIntakeApi = async (data: CreateGuestWalkInIntakeRequest): Promise<void> => {
  await api.post("/appointments/walk-in/guest-intake", data)
}

export const createGuestEmergencyIntakeApi = async (data: CreateGuestWalkInIntakeRequest): Promise<void> => {
  await api.post("/appointments/emergency/guest-intake", data)
}
