import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminAlertsPage from "@/pages/dashboard/AdminAlertsPage"
import { adminClinic, adminUser } from "@/test/adminData"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const clinicAlert = {
  alertId: "alert-1",
  type: "pending_clinic",
  severity: "high",
  title: "Phòng khám chờ duyệt",
  description: "Phòng khám Hoa Mai đang chờ duyệt.",
  timestamp: "2026-12-01T00:00:00Z",
  clinic: adminClinic(),
  user: null,
}
const userAlert = {
  ...clinicAlert,
  alertId: "alert-2",
  type: "inactive_user",
  severity: "medium",
  title: "Tài khoản không hoạt động",
  clinic: null,
  user: adminUser({ isActive: false }),
}
const alerts = { items: [clinicAlert, userAlert], stats: { total: 2, high: 1, medium: 1, low: 0 } }

describe("AdminAlertsPage", () => {
  it("does not offer a filter that never finds anything", async () => {
    fakeApi({ "GET /admin/alerts": alerts })

    renderPage(<AdminAlertsPage />)

    expect(await screen.findByText("Phòng khám chờ duyệt")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Hệ thống" })).not.toBeInTheDocument()
  })

  it("rejects a clinic and refreshes the alerts", async () => {
    const api = fakeApi({ "GET /admin/alerts": alerts, "POST /admin/clinics/clinic-1/reject": {} })
    renderPage(<AdminAlertsPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Từ chối" }))
    const dialog = within(screen.getByRole("dialog"))
    await userEvent.type(dialog.getByRole("textbox"), "Thiếu giấy phép")
    await userEvent.click(dialog.getByRole("button", { name: "Từ chối" }))

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(api.callsTo("POST /admin/clinics/clinic-1/reject")[0].body).toEqual({ reason: "Thiếu giấy phép" })
    expect(api.callsTo("GET /admin/alerts")).toHaveLength(2)
  })

  it("says why an account was not unlocked", async () => {
    fakeApi({ "GET /admin/alerts": alerts, "POST /admin/users/user-1/toggle-status": new Refusal(404, "Không tìm thấy người dùng.") })
    renderPage(<AdminAlertsPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Mở khóa" }))
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Mở khóa" }))

    expect(await screen.findByText("Không tìm thấy người dùng.")).toBeInTheDocument()
  })

  it("does not take a failure for a quiet day", async () => {
    fakeApi({ "GET /admin/alerts": new Refusal(500) })

    renderPage(<AdminAlertsPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Không có cảnh báo nào")).not.toBeInTheDocument()
  })
})
