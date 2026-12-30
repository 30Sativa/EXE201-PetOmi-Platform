import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Check } from "lucide-react"
import { toast } from "sonner"

import ReminderPreferenceRow from "@/components/dashboard/owner/reminders/ReminderPreferenceRow"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import Modal from "@/components/ui/Modal"
import { getErrorMessage } from "@/lib/apiError"
import { reminderTypeLabel } from "@/lib/petDisplay"
import { queryKeys } from "@/lib/queryKeys"
import { getReminderPreferencesApi, updateReminderPreferencesApi } from "@/services/reminder-preferences.service"
import type { ReminderPreferenceResponse, UpdateReminderPreferenceRequest } from "@/types"

const DESCRIPTIONS: Record<string, string> = {
  Vaccine: "Nhắc lịch tiêm phòng vaccine cho thú cưng.",
  Medication: "Nhắc uống thuốc đúng giờ theo toa.",
  FollowUp: "Nhắc lịch tái khám định kỳ.",
  Deworming: "Nhắc lịch tẩy giun định kỳ.",
  Grooming: "Nhắc lịch cắt tỉa, tắm rửa.",
  WeightTracking: "Nhắc theo dõi cân nặng thú cưng.",
  Custom: "Các nhắc nhở do bạn tự tạo.",
  AbandonedUpgrade:
    "Nhắc khi bạn dùng hết lượt AI miễn phí mà chưa nâng cấp. Lưu ý: dù tắt, banner vẫn hiện 1 lần mỗi khi bạn đăng nhập.",
}

type Preference = Required<UpdateReminderPreferenceRequest>

function preferenceOf(type: string, saved: ReminderPreferenceResponse[]): Preference {
  const found = saved.find((preference) => preference.reminderType.toLowerCase() === type.toLowerCase())
  return {
    reminderType: type,
    isEnabled: found?.isEnabled ?? true,
    remindBeforeMinutes: found?.remindBeforeMinutes ?? 60,
    channel: found?.channel ?? "PushEmail",
  }
}

export default function ReminderPreferencesModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const preferences = useQuery({ queryKey: queryKeys.reminderPreferences, queryFn: getReminderPreferencesApi })
  /** Only what was changed and not saved yet, by type. */
  const [changes, setChanges] = useState<Record<string, Preference>>({})
  const changedPreferences = Object.values(changes)

  const save = useMutation({
    mutationFn: async (wanted: Preference[]) => {
      const answers = await Promise.allSettled(wanted.map(updateReminderPreferencesApi))
      await queryClient.invalidateQueries({ queryKey: queryKeys.reminderPreferences })
      return wanted.map((preference, index) => ({ type: preference.reminderType, answer: answers[index] }))
    },
    onSuccess: (results) => {
      const savedTypes = results.filter(({ answer }) => answer.status === "fulfilled").map(({ type }) => type)
      setChanges((current) => Object.fromEntries(Object.entries(current).filter(([type]) => !savedTypes.includes(type))))

      if (savedTypes.length === results.length) toast.success("Lưu cài đặt thành công!")
      for (const { type, answer } of results) {
        if (answer.status === "rejected") toast.error(`${reminderTypeLabel(type)}: ${getErrorMessage(answer.reason)}`)
      }
    },
  })

  return (
    <Modal
      title="Cài đặt nhắc nhở"
      description="Cấu hình thời điểm nhận thông báo cho từng loại nhắc nhở."
      onClose={onClose}
      isBusy={save.isPending}
      className="w-[min(680px,100%)]"
    >
      <WhenLoaded query={preferences}>
        {(saved) => (
          <div className="grid gap-4">
            {changedPreferences.length > 0 ? (
              <button
                type="button"
                onClick={() => save.mutate(changedPreferences)}
                disabled={save.isPending}
                className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-po-primary px-4 text-xs font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
              >
                <Check className="size-4" />
                Lưu tất cả thay đổi
              </button>
            ) : null}
            <div className="grid gap-4">
              {Object.entries(DESCRIPTIONS).map(([type, description]) => {
                const preference = changes[type] ?? preferenceOf(type, saved)
                return (
                  <ReminderPreferenceRow
                    key={type}
                    label={reminderTypeLabel(type)}
                    description={description}
                    isEnabled={preference.isEnabled}
                    remindBeforeMinutes={preference.remindBeforeMinutes}
                    hasChanged={type in changes}
                    isSaving={save.isPending}
                    onChange={(change) => setChanges((current) => ({ ...current, [type]: { ...preference, ...change } }))}
                    onSave={() => save.mutate([preference])}
                  />
                )
              })}
            </div>
          </div>
        )}
      </WhenLoaded>
    </Modal>
  )
}
