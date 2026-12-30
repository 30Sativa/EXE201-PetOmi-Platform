import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminSettingsPage from "@/pages/dashboard/AdminSettingsPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const trialDays = {
  settingKey: "Promotion:Trial:Days",
  settingValue: "7",
  category: "Promotion",
  description: "So ngay dung thu Premium mien phi.",
  updatedAt: "2026-12-01T00:00:00Z",
}
const trialEnabled = { ...trialDays, settingKey: "Promotion:Trial:Enabled", settingValue: "true" }

describe("AdminSettingsPage", () => {
  it("shows the settings of the API under their category", async () => {
    fakeApi({ "GET /admin/settings": [trialEnabled, trialDays] })

    renderPage(<AdminSettingsPage />)

    expect(await screen.findByText("Số ngày dùng thử")).toBeInTheDocument()
    expect(screen.getByText("7")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Ưu đãi Premium" })).toBeInTheDocument()
  })

  it("finds a setting by its name", async () => {
    fakeApi({ "GET /admin/settings": [trialEnabled, trialDays] })
    renderPage(<AdminSettingsPage />)
    await screen.findByText("Số ngày dùng thử")

    await userEvent.type(screen.getByPlaceholderText("Tìm kiếm cấu hình..."), "bật dùng")

    expect(screen.getByText("Bật dùng thử miễn phí")).toBeInTheDocument()
    expect(screen.queryByText("Số ngày dùng thử")).not.toBeInTheDocument()
  })

  it("changes only the chosen setting", async () => {
    const api = fakeApi({
      "GET /admin/settings": [trialEnabled, trialDays],
      "PUT /admin/settings/Promotion%3ATrial%3ADays": { ...trialDays, settingValue: "14" },
    })
    renderPage(<AdminSettingsPage />)
    await screen.findByText("Số ngày dùng thử")

    await userEvent.click(screen.getByRole("button", { name: "Chỉnh sửa Số ngày dùng thử" }))
    const input = screen.getByRole("spinbutton", { name: "Số ngày dùng thử" })
    await userEvent.clear(input)
    await userEvent.type(input, "14")
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }))

    await waitFor(() => expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument())
    expect(api.callsTo("PUT /admin/settings/Promotion%3ATrial%3ADays").map((call) => call.body)).toEqual([{ value: "14" }])
    expect(api.callsTo("GET /admin/settings")).toHaveLength(2)
  })

  it("says why a setting was not saved and keeps what was typed", async () => {
    fakeApi({
      "GET /admin/settings": [trialDays],
      "PUT /admin/settings/Promotion%3ATrial%3ADays": new Refusal(404, "Không tìm thấy cấu hình."),
    })
    renderPage(<AdminSettingsPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa Số ngày dùng thử" }))
    await userEvent.type(screen.getByRole("spinbutton"), "7")
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }))

    expect(await screen.findByText("Không tìm thấy cấu hình.")).toBeInTheDocument()
    expect(screen.getByRole("spinbutton")).toHaveValue(77)
  })

  it("offers to try again when the settings cannot be loaded", async () => {
    const api = fakeApi({ "GET /admin/settings": new Refusal(500) })
    renderPage(<AdminSettingsPage />)

    const retry = await screen.findByRole("button", { name: "Thử lại" })
    api.answers["GET /admin/settings"] = [trialDays]
    await userEvent.click(retry)

    expect(await screen.findByText("Số ngày dùng thử")).toBeInTheDocument()
  })
})
