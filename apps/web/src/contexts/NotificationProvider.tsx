import { useEffect, useMemo, useState } from "react"
import { Outlet } from "react-router-dom"

import { useAuth } from "@/contexts/AuthContext"
import { NotificationContext } from "@/contexts/NotificationContext"
import { openHubConnection } from "@/lib/hubConnection"
import type { NotificationPayload, ReminderMessage } from "@/types"

function toNotification({ reminderId, title, message, reminderType, entityType, remindAt }: ReminderMessage): NotificationPayload {
  const createdAt = remindAt ?? new Date().toISOString()

  return {
    id: reminderId ?? `${title ?? "reminder"}-${createdAt}-${entityType ?? ""}`,
    type: "reminder",
    title: title ?? "Nhắc nhở",
    message: message ?? "",
    data: { reminderType, entityType, remindAt },
    createdAt,
    isRead: false,
  }
}

/** Starts from scratch for every user: `key` below makes React forget the notifications of the previous one. */
function UserNotifications({ userId }: { userId?: string }) {
  const [notifications, setNotifications] = useState<NotificationPayload[]>([])
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!userId) return

    return openHubConnection({
      hub: "notifications",
      userId,
      on: {
        ReceiveReminder: (message: ReminderMessage) => {
          const notification = toNotification(message)
          setNotifications((current) =>
            current.some(({ id }) => id === notification.id) ? current : [notification, ...current],
          )
        },
      },
      onConnectionChange: setIsConnected,
    })
  }, [userId])

  const value = useMemo(
    () => ({
      notifications,
      unreadCount: notifications.filter(({ isRead }) => !isRead).length,
      isConnected,
      markAsRead: (id: string) =>
        setNotifications((current) => current.map((item) => (item.id === id ? { ...item, isRead: true } : item))),
      markAllAsRead: () => setNotifications((current) => current.map((item) => ({ ...item, isRead: true }))),
    }),
    [notifications, isConnected],
  )

  return (
    <NotificationContext.Provider value={value}>
      <Outlet />
    </NotificationContext.Provider>
  )
}

/** A layout route around the dashboards; visitors of the public pages need no connection. */
export function NotificationProvider() {
  const { user } = useAuth()

  return <UserNotifications key={user?.id} userId={user?.id} />
}
