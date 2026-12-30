import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type {
  ReminderPreferenceResponse,
  UpdateReminderPreferenceRequest,
} from "@/types"

export const getReminderPreferencesApi = async (): Promise<
  ReminderPreferenceResponse[]
> => {
  const response = await api.get("/reminders/preferences")
  return unwrapResponse<ReminderPreferenceResponse[]>(response)
}

export const updateReminderPreferencesApi = async (
  data: UpdateReminderPreferenceRequest,
): Promise<ReminderPreferenceResponse> => {
  const response = await api.put("/reminders/preferences", data)
  return unwrapResponse<ReminderPreferenceResponse>(response)
}
