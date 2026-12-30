import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { queryKeys } from "@/lib/queryKeys"
import { createReminderApi, dismissReminderApi, getRemindersApi, toggleReminderApi } from "@/services/reminders.service"

/** All reminders, or those of one pet: the API has only one list. */
export const useReminders = (petId?: string) =>
  useQuery({
    queryKey: queryKeys.reminders,
    queryFn: getRemindersApi,
    select: (reminders) => (petId ? reminders.filter((reminder) => reminder.petId === petId) : reminders),
  })

/** Refreshes after a refusal too: the reminder may have been sent in the meantime. */
export function useReminderChanges() {
  const queryClient = useQueryClient()

  const onSettled = () => void queryClient.invalidateQueries({ queryKey: queryKeys.reminders })

  return {
    create: useMutation({ mutationFn: createReminderApi, onSettled }),
    toggle: useMutation({ mutationFn: toggleReminderApi, onSettled }),
    dismiss: useMutation({ mutationFn: dismissReminderApi, onSettled }),
  }
}
