import { nullIfNotFound } from "@/lib/apiError"
import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type {
  AddInventoryItemRequest,
  AssignableStaffRole,
  ClinicDoctorListItemResponse,
  ClinicLocationResponse,
  ClinicPetSearchItemResponse,
  ClinicPublicResponse,
  ClinicSearchResult,
  ClinicSePayAccountResponse,
  ClinicServiceRequest,
  CreateClinicRequest,
  CreateClinicResponse,
  DoctorScheduleResponse,
  InventoryItemResponse,
  MyClinicResponse,
  PagedData,
  SetDoctorScheduleRequest,
  StockAdjustRequest,
  UpdateClinicInfoRequest,
  UpdateClinicLocationRequest,
  UpsertClinicSePayAccountRequest,
} from "@/types"

export const getMyClinicApi = async (): Promise<MyClinicResponse | null> => {
  const response = await api.get("/clinic/my-clinic")
  return unwrapResponse<MyClinicResponse | null>(response)
}

export const searchClinicsApi = async (params?: {
  city?: string
  keyword?: string
  page?: number
  pageSize?: number
}): Promise<PagedData<ClinicSearchResult>> => {
  const response = await api.get("/public/clinics", { params })
  return unwrapResponse<PagedData<ClinicSearchResult>>(response)
}

export const createClinicApi = async (data: CreateClinicRequest): Promise<CreateClinicResponse> => {
  const response = await api.post("/clinic", data)
  return unwrapResponse<CreateClinicResponse>(response)
}

export const updateClinicInfoApi = async (clinicId: string, data: UpdateClinicInfoRequest): Promise<void> => {
  await api.put(`/clinic/${clinicId}/info`, data)
}

export const updateClinicLocationApi = async (
  clinicId: string,
  data: UpdateClinicLocationRequest,
): Promise<ClinicLocationResponse> => {
  const response = await api.patch(`/clinic/${clinicId}/location`, data)
  return unwrapResponse<ClinicLocationResponse>(response)
}

export const getClinicPublicApi = async (clinicId: string): Promise<ClinicPublicResponse> => {
  const response = await api.get(`/clinic/${clinicId}/public`)
  return unwrapResponse<ClinicPublicResponse>(response)
}

export const getClinicStaffApi = async (clinicId: string): Promise<ClinicDoctorListItemResponse[]> => {
  const response = await api.get(`/clinic/${clinicId}/doctors`)
  return unwrapResponse<ClinicDoctorListItemResponse[]>(response)
}

export const searchClinicPetsApi = async (
  clinicId: string,
  params: { search?: string; limit: number },
): Promise<ClinicPetSearchItemResponse[]> => {
  const response = await api.get(`/clinic/${clinicId}/pets/search`, { params })
  return unwrapResponse<ClinicPetSearchItemResponse[]>(response)
}

export const assignClinicStaffApi = async (
  clinicId: string,
  data: { vetEmail: string; role: AssignableStaffRole },
): Promise<void> => {
  await api.post(`/clinic/${clinicId}/staff`, data)
}

export const updateClinicStaffRoleApi = async (
  clinicId: string,
  vetClinicId: string,
  role: AssignableStaffRole,
): Promise<void> => {
  await api.put(`/clinic/${clinicId}/staff/${vetClinicId}/role`, { role })
}

export const deactivateClinicStaffApi = async (
  clinicId: string,
  vetClinicId: string,
  reason: string,
): Promise<void> => {
  await api.post(`/clinic/${clinicId}/staff/${vetClinicId}/deactivate`, { reason })
}

export const addClinicServiceApi = async (clinicId: string, data: ClinicServiceRequest): Promise<void> => {
  await api.post(`/clinic/${clinicId}/services`, data)
}

export const updateClinicServiceApi = async (
  clinicId: string,
  serviceId: string,
  data: ClinicServiceRequest,
): Promise<void> => {
  await api.put(`/clinic/${clinicId}/services/${serviceId}`, data)
}

export const deleteClinicServiceApi = async (clinicId: string, serviceId: string): Promise<void> => {
  await api.delete(`/clinic/${clinicId}/services/${serviceId}`)
}

export const getClinicScheduleApi = async (clinicId: string): Promise<DoctorScheduleResponse[]> => {
  const response = await api.get(`/clinic/${clinicId}/schedule`)
  return unwrapResponse<DoctorScheduleResponse[]>(response)
}

export const setDoctorScheduleApi = async (
  clinicId: string,
  vetClinicId: string,
  data: SetDoctorScheduleRequest,
): Promise<void> => {
  await api.post(`/clinic/${clinicId}/staff/${vetClinicId}/schedule`, data)
}

export const deleteDoctorScheduleApi = async (
  clinicId: string,
  vetClinicId: string,
  scheduleId: string,
): Promise<void> => {
  await api.delete(`/clinic/${clinicId}/staff/${vetClinicId}/schedule/${scheduleId}`)
}

export const getInventoryApi = async (clinicId: string): Promise<InventoryItemResponse[]> => {
  const response = await api.get(`/clinic/${clinicId}/inventory`)
  return unwrapResponse<InventoryItemResponse[]>(response)
}

export const getLowStockApi = async (clinicId: string): Promise<InventoryItemResponse[]> => {
  const response = await api.get(`/clinic/${clinicId}/inventory/low-stock`)
  return unwrapResponse<InventoryItemResponse[]>(response)
}

export const addInventoryItemApi = async (clinicId: string, data: AddInventoryItemRequest): Promise<void> => {
  await api.post(`/clinic/${clinicId}/inventory`, data)
}

export const stockInApi = async (clinicId: string, itemId: string, data: StockAdjustRequest): Promise<void> => {
  await api.post(`/clinic/${clinicId}/inventory/${itemId}/stock-in`, data)
}

export const stockOutApi = async (clinicId: string, itemId: string, data: StockAdjustRequest): Promise<void> => {
  await api.post(`/clinic/${clinicId}/inventory/${itemId}/stock-out`, data)
}

export const deleteInventoryItemApi = async (clinicId: string, itemId: string): Promise<void> => {
  await api.delete(`/clinic/${clinicId}/inventory/${itemId}`)
}

export const getSePayAccountApi = async (clinicId: string): Promise<ClinicSePayAccountResponse | null> => {
  const response = await nullIfNotFound(api.get(`/clinic-payments/${clinicId}/sepay-account`))
  return response && unwrapResponse<ClinicSePayAccountResponse>(response)
}

export const upsertSePayAccountApi = async (
  clinicId: string,
  data: UpsertClinicSePayAccountRequest,
): Promise<void> => {
  await api.put(`/clinic-payments/${clinicId}/sepay-account`, data)
}
