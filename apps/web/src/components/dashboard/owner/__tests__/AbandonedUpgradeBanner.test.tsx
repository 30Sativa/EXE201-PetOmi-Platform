import { useState } from "react"
import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { toast } from "sonner"
import { beforeEach, describe, expect, it, vi } from "vitest"

import AbandonedUpgradeBanner from "@/components/dashboard/owner/AbandonedUpgradeBanner"
import { NotificationContext } from "@/contexts/NotificationContext"
import { owner, renderOwnerPage } from "@/pages/dashboard/owner/__tests__/renderOwnerPage"
import { fakeApi } from "@/test/fakeApi"
import type { NotificationPayload } from "@/types"

const STATUS = "GET /chat/subscription/status"
const usedUp = { isPremium: false, usage: { remainingMessages: 0 } }
const TITLE = "Bạn đã bỏ dở nâng cấp Premium"

const reminder = (changes: Partial<NotificationPayload> = {}): NotificationPayload => ({
  id: "n1", type: "reminder", title: "Nâng cấp để hỏi tiếp", message: "Bạn đã hết lượt.", data: { reminderType: "AbandonedUpgrade" },
  createdAt: "2026-06-01T00:00:00Z", isRead: false, ...changes,
})

/** The banner is on the page before the notifications arrive, one after the other, as in the app. */
function BannerWith({ arriving }: { arriving: NotificationPayload[] }) {
  const [notifications, setNotifications] = useState<NotificationPayload[]>([])
  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount: 0, isConnected: true, markAsRead: vi.fn(), markAllAsRead: vi.fn() }}
    >
      <AbandonedUpgradeBanner />
      <button onClick={() => setNotifications((current) => arriving.slice(0, current.length + 1))}>nhận thông báo</button>
    </NotificationContext.Provider>
  )
}

const renderBanner = ({ arriving = [] as NotificationPayload[], user = owner } = {}) =>
  renderOwnerPage(<BannerWith arriving={arriving} />, { user })

const receive = () => userEvent.click(screen.getByRole("button", { name: "nhận thông báo" }))

describe("AbandonedUpgradeBanner", () => {
  beforeEach(() => {
    sessionStorage.clear()
    // Toasts can be dragged away; jsdom knows nothing of that.
    Element.prototype.setPointerCapture = vi.fn()
  })

  it("comes back only for another person after it was closed", async () => {
    fakeApi({ [STATUS]: usedUp })
    const first = renderBanner()
    await userEvent.click(await screen.findByRole("button", { name: "Để sau" }))
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument()
    first.unmount()

    const second = renderBanner()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument()
    second.unmount()

    renderBanner({ user: { ...owner, id: "u2" } })
    expect(await screen.findByText(TITLE)).toBeInTheDocument()
  })

  it("stays away as long as something is left", async () => {
    const api = fakeApi({ [STATUS]: { isPremium: false, usage: { remainingMessages: 3 } } })
    renderBanner()
    await vi.waitFor(() => expect(api.callsTo(STATUS)).toHaveLength(1))
    expect(screen.queryByText(TITLE)).not.toBeInTheDocument()
  })

  it("leads from the reminder to the plans inside the app", async () => {
    fakeApi({ [STATUS]: usedUp })
    renderBanner({ arriving: [reminder()] })
    await receive()
    await screen.findByText("Nâng cấp để hỏi tiếp")
    await userEvent.click(screen.getByRole("button", { name: "Nâng cấp" }))

    expect(await screen.findByText("trang /dashboard/owner/ai-plan")).toBeInTheDocument()
  })

  it("shows a reminder once, whatever else arrives", async () => {
    fakeApi({ [STATUS]: usedUp })
    renderBanner({ arriving: [reminder(), reminder({ id: "n2", title: "Lịch hẹn mới", data: {} })] })
    await receive()
    await screen.findByText("Nâng cấp để hỏi tiếp")
    toast.dismiss("n1")
    await waitFor(() => expect(screen.queryByText("Nâng cấp để hỏi tiếp")).not.toBeInTheDocument())

    await receive()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(screen.queryByText("Nâng cấp để hỏi tiếp")).not.toBeInTheDocument()
  })

  it("does not show a reminder again that was read already", async () => {
    fakeApi({ [STATUS]: usedUp })
    renderBanner({ arriving: [reminder({ id: "n2", title: "Đã đọc rồi", isRead: true })] })
    await receive()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(screen.queryByText("Đã đọc rồi")).not.toBeInTheDocument()
  })
})
