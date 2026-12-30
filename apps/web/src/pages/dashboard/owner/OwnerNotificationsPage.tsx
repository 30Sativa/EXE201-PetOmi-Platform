import { Bell, CheckCheck, Wifi, WifiOff } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { useNotifications } from "@/contexts/NotificationContext"
import { formatRelativeTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { NotificationPayload } from "@/types"

const TYPES: Record<NotificationPayload["type"], { icon: string; label: string }> = {
  reminder: { icon: "🔔", label: "Nhắc nhở" },
  appointment: { icon: "📅", label: "Lịch hẹn" },
  review: { icon: "⭐", label: "Đánh giá" },
  system: { icon: "ℹ️", label: "Hệ thống" },
}

export default function OwnerNotificationsPage() {
  const { notifications, unreadCount, isConnected, markAsRead, markAllAsRead } = useNotifications()
  const ConnectionIcon = isConnected ? Wifi : WifiOff

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-po-text">Thông báo</h2>
          <p className="mt-1 text-sm text-po-text-muted">
            Nhận thông báo tức thời về lịch hẹn, nhắc nhở và cập nhật hệ thống.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold",
              isConnected
                ? "border-po-success bg-po-success-soft text-po-success"
                : "border-po-border bg-po-surface-muted text-po-text-muted",
            )}
          >
            <ConnectionIcon className="size-4" />
            {isConnected ? "Đã kết nối" : "Mất kết nối"}
          </div>

          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllAsRead}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-po-border bg-white px-4 text-sm font-semibold text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-text"
            >
              <CheckCheck className="size-4" />
              Đánh dấu đã đọc ({unreadCount})
            </button>
          ) : null}
        </div>
      </div>

      {isConnected ? null : (
        <div className="rounded-2xl border border-po-warning bg-po-warning-soft p-4">
          <p className="text-sm font-semibold text-po-warning">Mất kết nối thông báo</p>
          <p className="mt-1 text-xs text-po-text-muted">
            Tạm thời chưa nhận được thông báo mới. Hệ thống đang tự kết nối lại.
          </p>
        </div>
      )}

      <DashboardSection
        title={`${notifications.length} thông báo`}
        subtitle={unreadCount > 0 ? `${unreadCount} chưa đọc` : "Tất cả đã đọc"}
      >
        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="Chưa có thông báo nào"
            description="Các thông báo về lịch hẹn và nhắc nhở sẽ xuất hiện ở đây."
          />
        ) : (
          <div className="grid gap-2">
            {notifications.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onRead={() => markAsRead(notification.id)}
              />
            ))}
          </div>
        )}
      </DashboardSection>
    </div>
  )
}

function NotificationRow({ notification, onRead }: { notification: NotificationPayload; onRead: () => void }) {
  const { icon, label } = TYPES[notification.type]

  return (
    <button
      type="button"
      onClick={onRead}
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-4 py-3 text-left transition",
        notification.isRead ? "border-po-border bg-white opacity-70" : "border-po-primary/30 bg-po-primary-soft",
      )}
    >
      <span className="mt-0.5 text-xl">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2 text-sm font-bold text-po-text">
          {notification.title}
          {notification.isRead ? null : <span className="size-2 shrink-0 rounded-full bg-po-primary" />}
        </span>
        {notification.message ? (
          <span className="mt-0.5 block text-xs text-po-text-muted">{notification.message}</span>
        ) : null}
        <span className="mt-1 flex items-center gap-2 text-xs text-po-text-subtle">
          <StatusBadge variant="info" label={label} />
          <span>·</span>
          <span>{formatRelativeTime(notification.createdAt)}</span>
        </span>
      </span>
    </button>
  )
}
