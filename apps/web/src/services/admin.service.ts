import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type {
  AdminAlertsResponse,
  AdminDashboardResponse,
  AdminRolesResponse,
  AdminUserBehaviorResponse,
  AdminUserListResponse,
  AuditLogItemResponse,
  ClinicListItemResponse,
  PagedData,
  ReviewClinicResponse,
  SystemSettingResponse,
} from "@/types"

interface PageRequest {
  page: number
  pageSize: number
}

export const getAdminDashboardApi = async (): Promise<AdminDashboardResponse> => {
  const response = await api.get("/admin/dashboard")
  return unwrapResponse<AdminDashboardResponse>(response)
}

export const getAdminUserBehaviorApi = async (params: {
  fromDate: string
  toDate: string
  origin: "all" | "real" | "synthetic"
}): Promise<AdminUserBehaviorResponse> => {
  const response = await api.get("/admin/user-behavior", { params })
  return unwrapResponse<AdminUserBehaviorResponse>(response)
}

export const getAdminAlertsApi = async (params: { maxItems: number }): Promise<AdminAlertsResponse> => {
  const response = await api.get("/admin/alerts", { params })
  return unwrapResponse<AdminAlertsResponse>(response)
}

export const getAuditLogsApi = async ({
  category,
  action,
  ...params
}: PageRequest & { category?: string; action?: string; fromDate?: string }): Promise<PagedData<AuditLogItemResponse>> => {
  const response = await api.get("/admin/audit-logs", {
    params: { ...params, category: category || undefined, action: action || undefined },
  })
  return unwrapResponse<PagedData<AuditLogItemResponse>>(response)
}

export const getAdminClinicsApi = async (
  params: PageRequest & { status: string },
): Promise<PagedData<ClinicListItemResponse>> => {
  const response = await api.get("/admin/clinics", { params })
  return unwrapResponse<PagedData<ClinicListItemResponse>>(response)
}

export const approveClinicApi = async (clinicId: string): Promise<ReviewClinicResponse> => {
  const response = await api.post(`/admin/clinics/${clinicId}/approve`)
  return unwrapResponse<ReviewClinicResponse>(response)
}

export const rejectClinicApi = async (clinicId: string, reason: string): Promise<ReviewClinicResponse> => {
  const response = await api.post(`/admin/clinics/${clinicId}/reject`, { reason })
  return unwrapResponse<ReviewClinicResponse>(response)
}

export const getAdminUsersApi = async ({
  search,
  role,
  ...params
}: PageRequest & { search?: string; role?: string; isActive?: boolean }): Promise<PagedData<AdminUserListResponse>> => {
  const response = await api.get("/admin/users", {
    params: { ...params, search: search || undefined, role: role || undefined },
  })
  return unwrapResponse<PagedData<AdminUserListResponse>>(response)
}

export const toggleUserStatusApi = async (userId: string, isActive: boolean): Promise<AdminUserListResponse> => {
  const response = await api.post(`/admin/users/${userId}/toggle-status`, { isActive })
  return unwrapResponse<AdminUserListResponse>(response)
}

export const getAdminRolesApi = async (): Promise<AdminRolesResponse> => {
  const response = await api.get("/admin/roles")
  return unwrapResponse<AdminRolesResponse>(response)
}

export const assignAdminRoleApi = async (userId: string): Promise<AdminUserListResponse> => {
  const response = await api.post(`/admin/users/${userId}/assign-admin`)
  return unwrapResponse<AdminUserListResponse>(response)
}

export const revokeAdminRoleApi = async (userId: string): Promise<AdminUserListResponse> => {
  const response = await api.post(`/admin/users/${userId}/revoke-admin`)
  return unwrapResponse<AdminUserListResponse>(response)
}

export const getSystemSettingsApi = async (): Promise<SystemSettingResponse[]> => {
  const response = await api.get("/admin/settings")
  return unwrapResponse<SystemSettingResponse[]>(response)
}

export const updateSystemSettingApi = async (key: string, value: string): Promise<SystemSettingResponse> => {
  const response = await api.put(`/admin/settings/${encodeURIComponent(key)}`, { value })
  return unwrapResponse<SystemSettingResponse>(response)
}
