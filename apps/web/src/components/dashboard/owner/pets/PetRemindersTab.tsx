import { useState } from "react"
import { Bell, Plus } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import CreateReminderModal from "@/components/dashboard/owner/reminders/CreateReminderModal"
import ReminderList from "@/components/dashboard/owner/reminders/ReminderList"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { useReminders } from "@/hooks/useReminders"

export default function PetRemindersTab({ petId }: { petId: string }) {
  const reminders = useReminders(petId)
  const [isAdding, setIsAdding] = useState(false)

  const countWith = (status: string) =>
    reminders.data?.filter((reminder) => reminder.status.toLowerCase() === status).length ?? 0
  const dismissedCount = countWith("dismissed")

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          {reminders.data ? <StatusBadge variant="success" label={`${countWith("pending")} đang hoạt động`} /> : null}
          {dismissedCount > 0 ? <StatusBadge label={`${dismissedCount} đã bỏ qua`} /> : null}
        </div>
        <SmallButton icon={Plus} onClick={() => setIsAdding(true)}>Tạo nhắc nhở</SmallButton>
      </div>

      <DashboardSection title="Nhắc nhở của thú cưng">
        <WhenLoaded query={reminders}>
          {(all) =>
            all.length === 0 ? (
              <EmptyState
                icon={Bell}
                title="Chưa có nhắc nhở nào"
                description="Tạo nhắc nhở để không bỏ lỡ lịch tiêm phòng, uống thuốc hay tái khám."
              />
            ) : (
              <ReminderList reminders={all} />
            )
          }
        </WhenLoaded>
      </DashboardSection>

      {isAdding ? <CreateReminderModal petId={petId} onClose={() => setIsAdding(false)} /> : null}
    </div>
  )
}
