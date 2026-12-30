import { useState } from "react"
import { Bell, Plus, Settings } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import CreateReminderModal from "@/components/dashboard/owner/reminders/CreateReminderModal"
import ReminderList from "@/components/dashboard/owner/reminders/ReminderList"
import ReminderPreferencesModal from "@/components/dashboard/owner/reminders/ReminderPreferencesModal"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import TabFilter from "@/components/ui/TabFilter"
import { useReminders } from "@/hooks/useReminders"
import { cn } from "@/lib/utils"
import type { ReminderResponse } from "@/types"

type Filter = "all" | "pending" | "dismissed"

const FILTERS: Array<{ value: Filter; label: string; emptyTitle: string }> = [
  { value: "all", label: "Tất cả", emptyTitle: "Chưa có nhắc nhở nào" },
  { value: "pending", label: "Đang hoạt động", emptyTitle: "Không có nhắc nhở đang hoạt động" },
  { value: "dismissed", label: "Đã bỏ qua", emptyTitle: "Không có nhắc nhở đã bỏ qua" },
]

const matching = (reminders: ReminderResponse[], filter: Filter) =>
  filter === "all" ? reminders : reminders.filter((reminder) => reminder.status.toLowerCase() === filter)

export default function OwnerRemindersPage() {
  const reminders = useReminders()
  const [filter, setFilter] = useState<Filter>("all")
  const [isCreating, setIsCreating] = useState(false)
  const [isShowingPreferences, setIsShowingPreferences] = useState(false)

  const count = (counted: Filter) => (reminders.data ? String(matching(reminders.data, counted).length) : "-")

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-po-text">Nhắc nhở</h2>
          <p className="mt-1 text-sm text-po-text-muted">Quản lý các nhắc nhở về lịch hẹn, tiêm phòng và tái khám.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsShowingPreferences(true)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-po-border bg-white text-po-text-muted transition hover:border-po-primary hover:text-po-primary"
            title="Cài đặt nhắc nhở"
            aria-label="Cài đặt nhắc nhở"
          >
            <Settings className="size-4" />
          </button>
          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
          >
            <Plus className="size-4" />
            Tạo nhắc nhở
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Summary label="Tổng nhắc nhở" value={count("all")} />
        <Summary label="Đang hoạt động" value={count("pending")} isHighlighted />
        <Summary label="Đã bỏ qua" value={count("dismissed")} />
      </div>

      <TabFilter tabs={FILTERS} activeTab={filter} onChange={setFilter} />

      <DashboardSection title={`${count(filter)} nhắc nhở`}>
        <WhenLoaded query={reminders}>
          {(all) => {
            const shown = matching(all, filter)
            return shown.length === 0 ? (
              <EmptyState
                icon={Bell}
                title={FILTERS.find(({ value }) => value === filter)!.emptyTitle}
                description="Nhắc nhở sẽ được tạo tự động khi bạn đặt lịch hẹn hoặc tiêm phòng."
                action={
                  filter === "all" ? (
                    <SmallButton icon={Plus} onClick={() => setIsCreating(true)}>
                      Tạo nhắc nhở
                    </SmallButton>
                  ) : undefined
                }
              />
            ) : (
              <ReminderList reminders={shown} showsPetName />
            )
          }}
        </WhenLoaded>
      </DashboardSection>

      {isCreating ? <CreateReminderModal onClose={() => setIsCreating(false)} /> : null}
      {isShowingPreferences ? <ReminderPreferencesModal onClose={() => setIsShowingPreferences(false)} /> : null}
    </div>
  )
}

function Summary({ label, value, isHighlighted }: { label: string; value: string; isHighlighted?: boolean }) {
  return (
    <div className={cn("rounded-[24px] border border-po-border p-4", isHighlighted ? "bg-po-success-soft text-po-success" : "bg-po-surface-muted text-po-text")}>
      <p className={cn("text-sm font-semibold", isHighlighted ? "" : "text-po-text-muted")}>{label}</p>
      <p className="mt-2 text-2xl font-extrabold">{value}</p>
    </div>
  )
}
