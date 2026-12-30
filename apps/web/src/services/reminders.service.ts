import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type { CreateReminderRequest, ReminderResponse } from "@/types"

export const getRemindersApi = async (): Promise<ReminderResponse[]> => {
  const response = await api.get("/reminders")
  return unwrapResponse<ReminderResponse[]>(response)
}

export const createReminderApi = async (
  data: CreateReminderRequest,
): Promise<ReminderResponse> => {
  const response = await api.post("/reminders", data)
  return unwrapResponse<ReminderResponse>(response)
}

export const toggleReminderApi = async (
  reminderId: string,
): Promise<ReminderResponse> => {
  const response = await api.post(`/reminders/${reminderId}/toggle`)
  return unwrapResponse<ReminderResponse>(response)
}

export const dismissReminderApi = async (
  reminderId: string,
): Promise<ReminderResponse> => {
  const response = await api.post(`/reminders/${reminderId}/dismiss`)
  return unwrapResponse<ReminderResponse>(response)
}
