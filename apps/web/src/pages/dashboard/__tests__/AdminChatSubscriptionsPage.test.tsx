import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminChatSubscriptionsPage from "@/pages/dashboard/AdminChatSubscriptionsPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const payment = (number: number, values: object = {}) => ({
  paymentId: `payment-${number}`,
  ownerUserId: "user-1",
  ownerName: "Nguyễn An",
  ownerEmail: "an@example.com",
  planCode: "premium",
  planName: "Premium",
  status: "Paid",
  amount: 100_000,
  currency: "VND",
  provider: "SePay",
  paymentReference: `PO${number}`,
  expiresAt: "2026-12-01T00:00:00Z",
  createdAt: "2026-12-01T00:00:00Z",
  ...values,
})
const LIST = "GET /admin/chat-subscriptions"

describe("AdminChatSubscriptionsPage", () => {
  it("loads as many payments as the API gives and says how many the numbers are about", async () => {
    const api = fakeApi({
      [LIST]: { plans: [], subscriptions: [], vouchers: [], payments: [payment(1), payment(2, { status: "Pending" })] },
    })

    renderPage(<AdminChatSubscriptionsPage />)

    expect(await screen.findByText("1/2 giao dịch gần nhất đã thanh toán")).toBeInTheDocument()
    expect(api.callsTo(LIST)[0].params).toEqual({ take: 200 })
  })

  it("shows the details of a payment", async () => {
    fakeApi({ [LIST]: { plans: [], subscriptions: [], vouchers: [], payments: [payment(1)] } })
    renderPage(<AdminChatSubscriptionsPage />)

    await userEvent.click(await screen.findByRole("button", { name: /Xem chi tiết giao dịch/ }))

    expect(within(screen.getByRole("dialog", { name: "PO1" })).getByText("SePay")).toBeInTheDocument()
  })

  it("says that the file could not be made", async () => {
    fakeApi({
      [LIST]: { plans: [], subscriptions: [], vouchers: [], payments: [] },
      "GET /admin/chat-subscriptions/export": new Refusal(500),
    })
    renderPage(<AdminChatSubscriptionsPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Xuất Excel" }))

    expect(await screen.findByText("Không thể xuất file Excel. Vui lòng thử lại.")).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole("button", { name: "Xuất Excel" })).toBeEnabled())
  })

  it("does not show zeros when the payments cannot be loaded", async () => {
    fakeApi({ [LIST]: new Refusal(500) })

    renderPage(<AdminChatSubscriptionsPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Doanh thu đã thu")).not.toBeInTheDocument()
  })
})
