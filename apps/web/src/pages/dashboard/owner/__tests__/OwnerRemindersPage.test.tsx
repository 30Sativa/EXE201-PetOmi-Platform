import { fireEvent, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import OwnerRemindersPage from "@/pages/dashboard/owner/OwnerRemindersPage"
import { fakeApi, Refusal } from "@/test/fakeApi"

import { kindOfToast, mochi, reminder } from "./ownerData"
import { renderOwnerPage } from "./renderOwnerPage"

const answers = { "GET /pets": [mochi], "GET /reminders": [reminder()] as unknown }

describe("OwnerRemindersPage", () => {
  afterEach(() => vi.useRealTimers())

  it("shows the type, status and pet of a reminder in Vietnamese", async () => {
    fakeApi(answers)
    renderOwnerPage(<OwnerRemindersPage />)

    expect(await screen.findByText("Tẩy giun")).toBeInTheDocument()
    expect(screen.getByText("Đang chờ")).toBeInTheDocument()
    expect(await screen.findByText("Thú cưng: Mochi")).toBeInTheDocument()
  })

  it("says why a reminder could not be switched off or dismissed", async () => {
    fakeApi({
      ...answers,
      "POST /reminders/r1/toggle": new Refusal(409, "Nhắc nhở đã được gửi."),
      "POST /reminders/r1/dismiss": new Refusal(400, "Nhắc nhở đã bị bỏ qua trước đó."),
    })
    renderOwnerPage(<OwnerRemindersPage />)

    await userEvent.click(await screen.findByRole("switch"))
    expect(await kindOfToast("Nhắc nhở đã được gửi.")).toBe("error")

    await userEvent.click(screen.getByTitle("Bỏ qua nhắc nhở"))
    await userEvent.click(screen.getByRole("button", { name: "Bỏ qua" }))
    expect(await kindOfToast("Nhắc nhở đã bị bỏ qua trước đó.")).toBe("error")
  })

  it("offers to load the reminders again when that failed", async () => {
    const api = fakeApi({ ...answers, "GET /reminders": new Refusal(500) })
    renderOwnerPage(<OwnerRemindersPage />)

    const retry = await screen.findByRole("button", { name: "Thử lại" })
    api.answers["GET /reminders"] = [reminder()]
    await userEvent.click(retry)
    expect(await screen.findByText("Tẩy giun cho Mochi")).toBeInTheDocument()
  })

  it("suggests tomorrow here, repeats until the end of the last day, and says why a reminder is refused", async () => {
    // 6:30 on 11 June here, still 10 June in London.
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-10T23:30:00Z") })
    const api = fakeApi({ ...answers, "POST /reminders": new Refusal(400, "Thú cưng không tồn tại.") })
    renderOwnerPage(<OwnerRemindersPage />)
    await userEvent.click(await screen.findByRole("button", { name: "Tạo nhắc nhở" }))

    const dialog = screen.getByRole("dialog")
    expect(within(dialog).getByLabelText(/Ngày nhắc/)).toHaveValue("2026-06-12")
    await userEvent.type(within(dialog).getByLabelText(/Tiêu đề/), "Tắm")
    await userEvent.selectOptions(within(dialog).getByLabelText("Lặp lại"), "weekly")
    fireEvent.change(within(dialog).getByLabelText("Kết thúc lặp"), { target: { value: "2026-07-03" } })
    await userEvent.click(within(dialog).getByRole("button", { name: "Tạo nhắc nhở" }))

    expect(await kindOfToast("Thú cưng không tồn tại.")).toBe("error")
    expect(api.callsTo("POST /reminders")[0].body).toMatchObject({
      remindAt: "2026-06-12T02:00:00.000Z",
      repeatUntil: "2026-07-03T16:59:59.000Z",
    })
    expect(within(dialog).getByLabelText(/Tiêu đề/)).toHaveValue("Tắm")
  })

  it("keeps the unsaved changes of the other settings when one is saved", async () => {
    const api = fakeApi({ ...answers, "GET /reminders/preferences": [], "PUT /reminders/preferences": {} })
    renderOwnerPage(<OwnerRemindersPage />)
    await userEvent.click(screen.getByRole("button", { name: "Cài đặt nhắc nhở" }))

    await userEvent.click(await screen.findByRole("switch", { name: "Tiêm phòng" }))
    await userEvent.click(screen.getByRole("switch", { name: "Tẩy giun" }))
    api.answers["GET /reminders/preferences"] = [{ reminderType: "Vaccine", isEnabled: false, remindBeforeMinutes: 60, channel: "PushEmail" }]
    await userEvent.click(screen.getByRole("button", { name: "Lưu Tiêm phòng" }))

    expect(await kindOfToast("Lưu cài đặt thành công!")).toBe("success")
    await waitFor(() => expect(screen.getByRole("button", { name: "Lưu Tiêm phòng" })).toBeDisabled())
    expect(screen.getByRole("switch", { name: "Tẩy giun" })).not.toBeChecked()
    expect(screen.getByRole("button", { name: "Lưu Tẩy giun" })).toBeEnabled()
    expect(api.callsTo("PUT /reminders/preferences")).toHaveLength(1)
  })

  it("says which settings were refused and why, and keeps them", async () => {
    fakeApi({
      ...answers,
      "GET /reminders/preferences": [],
      "PUT /reminders/preferences": ({ body }: { body: unknown }) =>
        (body as { reminderType: string }).reminderType === "Vaccine" ? new Refusal(400, "Loại nhắc nhở không hợp lệ.") : {},
    })
    renderOwnerPage(<OwnerRemindersPage />)
    await userEvent.click(screen.getByRole("button", { name: "Cài đặt nhắc nhở" }))
    await userEvent.click(await screen.findByRole("switch", { name: "Tiêm phòng" }))
    await userEvent.click(screen.getByRole("switch", { name: "Tẩy giun" }))
    await userEvent.click(screen.getByRole("button", { name: "Lưu tất cả thay đổi" }))

    expect(await kindOfToast("Tiêm phòng: Loại nhắc nhở không hợp lệ.")).toBe("error")
    expect(screen.getByRole("button", { name: "Lưu Tiêm phòng" })).toBeEnabled()
    expect(screen.getByRole("button", { name: "Lưu Tẩy giun" })).toBeDisabled()
  })
})
