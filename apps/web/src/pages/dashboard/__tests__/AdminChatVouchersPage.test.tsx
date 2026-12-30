import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminChatVouchersPage from "@/pages/dashboard/AdminChatVouchersPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const voucher = {
  voucherId: "voucher-1",
  code: "PETOMI20",
  name: "Ưu đãi tháng này",
  description: null,
  discountType: "Percent",
  discountValue: 20,
  maxDiscountAmount: null,
  minOrderAmount: 0,
  usageLimit: null,
  startsAt: "2026-12-01T01:00:30Z",
  expiresAt: "2099-01-01T02:00:45Z",
  isActive: true,
  usedCount: 3,
  createdByAdminId: null,
  createdAt: "2026-12-01T00:00:00Z",
  updatedAt: null,
}
const LIST = "GET /admin/chat-subscriptions/vouchers"
const SAVE = "PUT /admin/chat-subscriptions/vouchers/voucher-1"

describe("AdminChatVouchersPage", () => {
  it("does not move the dates of a voucher that is saved without a change", async () => {
    const api = fakeApi({ [LIST]: [voucher], [SAVE]: voucher })
    renderPage(<AdminChatVouchersPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Sửa voucher" }))
    expect(screen.getByLabelText("Bắt đầu")).toHaveValue("2026-12-01T08:00")
    expect(screen.getByLabelText("Hết hạn")).toHaveValue("2099-01-01T09:00")
    await userEvent.click(screen.getByRole("button", { name: "Lưu voucher" }))

    await waitFor(() => expect(api.callsTo(SAVE)).toHaveLength(1))
    expect(api.callsTo(SAVE)[0].body).toMatchObject({ startsAt: voucher.startsAt, expiresAt: voucher.expiresAt })
  })

  it("sends the date the admin sees", async () => {
    const api = fakeApi({ [LIST]: [voucher], [SAVE]: voucher })
    renderPage(<AdminChatVouchersPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Sửa voucher" }))
    await userEvent.clear(screen.getByLabelText("Hết hạn"))
    await userEvent.type(screen.getByLabelText("Hết hạn"), "2099-02-01T07:30")
    await userEvent.click(screen.getByRole("button", { name: "Lưu voucher" }))

    await waitFor(() => expect(api.callsTo(SAVE)).toHaveLength(1))
    expect(api.callsTo(SAVE)[0].body).toMatchObject({ expiresAt: "2099-02-01T00:30:00.000Z" })
  })

  it("says why a voucher was not saved and keeps what was typed", async () => {
    fakeApi({ [LIST]: [], "POST /admin/chat-subscriptions/vouchers": new Refusal(409, "Mã voucher đã tồn tại.") })
    renderPage(<AdminChatVouchersPage />)

    await userEvent.click(screen.getByRole("button", { name: "Tạo voucher" }))
    const form = within(screen.getByRole("dialog"))
    await userEvent.type(form.getByLabelText(/Mã voucher/), "tet2027")
    await userEvent.type(form.getByLabelText(/Tên/), "Ưu đãi Tết")
    await userEvent.type(form.getByLabelText(/Giảm \(%\)/), "10")
    await userEvent.click(form.getByRole("button", { name: "Tạo voucher" }))

    expect(await screen.findByText("Mã voucher đã tồn tại.")).toBeInTheDocument()
    expect(form.getByLabelText(/Mã voucher/)).toHaveValue("TET2027")
  })

  it("deletes a voucher after a confirmation", async () => {
    const api = fakeApi({ [LIST]: [voucher], "DELETE /admin/chat-subscriptions/vouchers/voucher-1": null })
    renderPage(<AdminChatVouchersPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Xóa voucher" }))
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Xóa" }))

    await waitFor(() => expect(api.callsTo("DELETE /admin/chat-subscriptions/vouchers/voucher-1")).toHaveLength(1))
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("does not take a failure for an empty list", async () => {
    fakeApi({ [LIST]: new Refusal(500) })

    renderPage(<AdminChatVouchersPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Không có voucher phù hợp")).not.toBeInTheDocument()
  })
})
