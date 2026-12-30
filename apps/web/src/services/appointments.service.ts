import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type {
  AppointmentListItemResponse,
  AppointmentResponse,
  AvailableSlotResponse,
  BookAppointmentRequest,
  CancelAppointmentRequest,
  ClinicDoctorResponse,
  PagedData,
  RescheduleAppointmentRequest,
} from "@/types"

/** The latest appointments first. */
export const getOwnerAppointmentsApi = async (params: {
  page: number
  pageSize: number
}): Promise<PagedData<AppointmentListItemResponse>> => {
  const response = await api.get("/appointments/owner", { params })
  return unwrapResponse<PagedData<AppointmentListItemResponse>>(response)
}

export const getAvailableSlotsApi = async (params: {
  clinicId: string
  date: string
  serviceId?: string
  vetClinicId?: string
}): Promise<AvailableSlotResponse[]> => {
  const response = await api.get("/appointments/owner/available-slots", { params })
  return unwrapResponse<AvailableSlotResponse[]>(response)
}

export const getClinicDoctorsApi = async (clinicId: string): Promise<ClinicDoctorResponse[]> => {
  const response = await api.get("/appointments/owner/doctors", { params: { clinicId } })
  return unwrapResponse<ClinicDoctorResponse[]>(response)
}

export const bookAppointmentApi = async (data: BookAppointmentRequest): Promise<AppointmentResponse> => {
  const response = await api.post("/appointments/owner/book", data)
  return unwrapResponse<AppointmentResponse>(response)
}

export const cancelAppointmentApi = async (
  appointmentId: string,
  data: CancelAppointmentRequest,
): Promise<AppointmentResponse> => {
  const response = await api.post(`/appointments/owner/${appointmentId}/cancel`, data)
  return unwrapResponse<AppointmentResponse>(response)
}

export const rescheduleAppointmentApi = async (
  appointmentId: string,
  data: RescheduleAppointmentRequest,
): Promise<AppointmentResponse> => {
  const response = await api.post(`/appointments/owner/${appointmentId}/reschedule`, data)
  return unwrapResponse<AppointmentResponse>(response)
}
