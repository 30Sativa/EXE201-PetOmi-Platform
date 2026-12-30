import { screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { appointment, clinicOf } from "@/pages/dashboard/clinic/__tests__/clinicData"
import ClinicDashboardPage from "@/pages/dashboard/ClinicDashboardPage"
import { fakeApi, Refusal, type ApiCall } from "@/test/fakeApi"
import { pageOf, renderPage } from "@/test/renderPage"

const today = Array.from({ length: 8 }, (_, index) => appointment({ appointmentId: `a${index}` }))

const answers = () => ({
  "GET /clinic/my-clinic": clinicOf("PrimaryVet"),
  "GET /appointments": ({ params }: ApiCall) =>
    params.status === "Completed" ? pageOf([], { totalRecords: 5 }) : pageOf(today, { totalRecords: 23 }),
})

const metric = async (label: string) => within((await screen.findAllByText(label))[0].parentElement!)

describe("ClinicDashboardPage", () => {
  it("counts all appointments of the day, not those that fit on the page", async () => {
    fakeApi(answers())
    renderPage(<ClinicDashboardPage />, "/")

    expect(await (await metric("Lịch hôm nay")).findByText("23")).toBeInTheDocument()
    expect(await (await metric("Lượt khám hôm nay")).findByText("5")).toBeInTheDocument()
  })

  it("asks only for what a vet may see, and links to nothing else", async () => {
    const api = fakeApi(answers())
    renderPage(<ClinicDashboardPage />, "/")
    expect(await screen.findAllByText(/^Pet /)).toHaveLength(8)

    expect(new Set(api.calls.map((call) => call.path))).toEqual(new Set(["/clinic/my-clinic", "/appointments"]))
    for (const name of ["Mở kho", "Đối soát", "Mở thu ngân"]) expect(screen.queryByRole("link", { name })).not.toBeInTheDocument()
  })

  it("shows no zero for figures that did not load", async () => {
    fakeApi({
      ...answers(),
      "GET /clinic/my-clinic": clinicOf("ClinicOwner"),
      "GET /invoices/billing-summary": new Refusal(500),
      "GET /clinic/c1/inventory/low-stock": new Refusal(500),
      "GET /invoices/sepay/reconciliation": new Refusal(500),
    })
    renderPage(<ClinicDashboardPage />, "/")

    expect(await screen.findAllByRole("button", { name: "Thử lại" })).toHaveLength(3)
    expect((await metric("Hóa đơn chưa thu")).getAllByText("-")).not.toHaveLength(0)
    expect(screen.queryByText("Kho ổn định")).not.toBeInTheDocument()
    expect(screen.queryByText("Không có giao dịch treo")).not.toBeInTheDocument()
  })

  it("does not tell the staff of a clinic to register one because a request failed", async () => {
    fakeApi({ "GET /clinic/my-clinic": new Refusal(500) })
    renderPage(<ClinicDashboardPage />, "/")

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Chưa có hồ sơ phòng khám")).not.toBeInTheDocument()
  })
})
