import { useState } from "react"
import { toast } from "sonner"

import ReminderCard from "@/components/dashboard/owner/reminders/ReminderCard"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import { usePets } from "@/hooks/usePets"
import { useReminderChanges } from "@/hooks/useReminders"
import { getErrorMessage } from "@/lib/apiError"
import type { ReminderResponse } from "@/types"

interface ReminderListProps {
  reminders: ReminderResponse[]
  /** On the page of one pet its name would only repeat. */
  showsPetName?: boolean
}

export default function ReminderList({ reminders, showsPetName = false }: ReminderListProps) {
  const { data: pets } = usePets()
  const { toggle, dismiss } = useReminderChanges()
  const [dismissing, setDismissing] = useState<ReminderResponse | null>(null)
  const showReason = (error: Error) => toast.error(getErrorMessage(error))

  return (
    <div className="grid gap-3">
      {reminders.map((reminder) => (
        <ReminderCard
          key={reminder.reminderId}
          reminder={reminder}
          petName={showsPetName ? pets?.find((pet) => pet.petId === reminder.petId)?.name : undefined}
          isToggling={toggle.isPending && toggle.variables === reminder.reminderId}
          onToggle={() => toggle.mutate(reminder.reminderId, { onError: showReason })}
          onDismiss={() => setDismissing(reminder)}
        />
      ))}

      {dismissing ? (
        <ConfirmDialog
          isOpen
          onClose={() => setDismissing(null)}
          onConfirm={() =>
            dismiss.mutate(dismissing.reminderId, { onSuccess: () => setDismissing(null), onError: showReason })
          }
          title="Bỏ qua nhắc nhở"
          description={`Bạn có chắc muốn bỏ qua nhắc nhở "${dismissing.title}"?`}
          confirmLabel="Bỏ qua"
          variant="warning"
          isLoading={dismiss.isPending}
        />
      ) : null}
    </div>
  )
}
