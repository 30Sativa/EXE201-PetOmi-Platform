import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import AdminAuditLogsPage from "@/pages/dashboard/AdminAuditLogsPage"
import { fakeApi, type ApiCall } from "@/test/fakeApi"
import { pageOf, renderPage } from "@/test/renderPage"

const log = {
  auditLogId: "log-1",
  userId: "user-1",
  userEmail: "admin@example.com",
  userFullName: null,
  action: "UpdateClinicInfo",
  entityType: null,
  entityId: null,
  severity: "Info",
  category: "Clinic",
  ipAddress: null,
  createdAt: "2026-12-30T01:00:00Z",
}

describe("AdminAuditLogsPage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-30T03:00:00Z"), toFake: ["Date"] })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("names the actions and categories the way the API writes them", async () => {
    fakeApi({ "GET /admin/audit-logs": pageOf([log, { ...log, auditLogId: "log-2", action: "StockIn", category: "Inventory" }]) })

    renderPage(<AdminAuditLogsPage />)

    const table = within(await screen.findByRole("table"))
    expect(await table.findByText("Cập nhật phòng khám")).toBeInTheDocument()
    expect(table.getByText("Nhập kho")).toBeInTheDocument()
    expect(table.getByText("Kho thuốc")).toBeInTheDocument()
  })

  it("filters by an action that the API writes", async () => {
    const api = fakeApi({ "GET /admin/audit-logs": pageOf([log]) })
    renderPage(<AdminAuditLogsPage />)

    await userEvent.click(screen.getByRole("button", { name: "Lịch hẹn" }))
    await userEvent.click(screen.getByRole("button", { name: "Lọc" }))
    await userEvent.selectOptions(screen.getByRole("combobox", { name: /Hành động/ }), "Xác nhận lịch")

    await waitFor(() =>
      expect(api.calls.at(-1)?.params).toMatchObject({ category: "Appointment", action: "ConfirmAppointment", page: 1 }),
    )
  })

  it("does not keep an action that the chosen category does not have", async () => {
    const api = fakeApi({ "GET /admin/audit-logs": pageOf([log]) })
    renderPage(<AdminAuditLogsPage />)
    await userEvent.click(screen.getByRole("button", { name: "Lọc" }))
    await userEvent.selectOptions(screen.getByRole("combobox", { name: /Hành động/ }), "Xác nhận lịch")

    await userEvent.click(screen.getByRole("button", { name: "Kho thuốc" }))

    await waitFor(() => expect(api.calls.some((call) => call.params.category === "Inventory")).toBe(true))
    expect(api.calls.filter((call) => call.params.category === "Inventory").every((call) => !call.params.action)).toBe(true)
  })

  it("counts today and the last seven days over all pages", async () => {
    const totals: Record<string, number> = { "2026-12-29T17:00:00.000Z": 31, "2026-12-23T17:00:00.000Z": 208 }
    fakeApi({
      "GET /admin/audit-logs": ({ params }: ApiCall) =>
        pageOf([log], { totalRecords: params.fromDate ? totals[String(params.fromDate)] : 990 }),
    })

    renderPage(<AdminAuditLogsPage />)

    expect(await screen.findByText("31")).toBeInTheDocument()
    expect(await screen.findByText("208")).toBeInTheDocument()
    expect(screen.getByText("990")).toBeInTheDocument()
  })
})
