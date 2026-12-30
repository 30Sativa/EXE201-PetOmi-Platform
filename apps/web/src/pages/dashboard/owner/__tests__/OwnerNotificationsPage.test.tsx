import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"

import { NotificationContext } from "@/contexts/NotificationContext"
import OwnerNotificationsPage from "@/pages/dashboard/owner/OwnerNotificationsPage"

import { renderOwnerPage } from "./renderOwnerPage"

it("marks a notification as read by keyboard too", async () => {
  const markAsRead = vi.fn()
  renderOwnerPage(
    <NotificationContext.Provider
      value={{
        notifications: [
          { id: "n1", type: "reminder", title: "Tẩy giun cho Mochi", message: "", createdAt: new Date().toISOString(), isRead: false },
        ],
        unreadCount: 1,
        isConnected: true,
        markAsRead,
        markAllAsRead: vi.fn(),
      }}
    >
      <OwnerNotificationsPage />
    </NotificationContext.Provider>,
  )

  screen.getByRole("button", { name: /Tẩy giun cho Mochi/ }).focus()
  await userEvent.keyboard("{Enter}")
  expect(markAsRead).toHaveBeenCalledWith("n1")
  expect(screen.getByText("Vừa xong")).toBeInTheDocument()
})
