export interface NotificationPayload {
  id: string
  type: "reminder" | "appointment" | "system" | "review"
  title: string
  message: string
  data?: Record<string, unknown>
  createdAt: string
  isRead: boolean
}

/** What the notification hub sends. */
export interface ReminderMessage {
  reminderId?: string
  title?: string
  message?: string
  reminderType?: string
  entityType?: string
  remindAt?: string
}

export interface NotificationContextType {
  notifications: NotificationPayload[]
  unreadCount: number
  isConnected: boolean
  markAsRead: (id: string) => void
  markAllAsRead: () => void
}
