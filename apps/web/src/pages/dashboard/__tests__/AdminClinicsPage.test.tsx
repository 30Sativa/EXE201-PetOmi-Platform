import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminClinicsPage from "@/pages/dashboard/AdminClinicsPage"
import { adminClinic } from "@/test/adminData"
import { fakeApi, Refusal, type ApiCall } from "@/test/fakeApi"
import { pageOf, renderPage } from "@/test/renderPage"

const table = async () => within(await screen.findByRole("table"))

describe("AdminClinicsPage", () => {
  it("shows how many clinics have each status", async () => {
    const totals: Record<string, number> = { Pending: 14, Approved: 27, Rejected: 5 }
    fakeApi({
      "GET /admin/clinics": ({ params }: ApiCall) => pageOf([adminClinic()], { totalRecords: totals[String(params.status)] }),
    })

    renderPage(<AdminClinicsPage />)

    expect(await screen.findByText("27")).toBeInTheDocument()
    expect(await screen.findByText("5")).toBeInTheDocument()
    expect(screen.getByText("14")).toBeInTheDocument()
  })

  it("shows the page before when the last clinic of a page is approved", async () => {
    let waiting = 11
    fakeApi({
      "GET /admin/clinics": ({ params }: ApiCall) => {
        const pageNumber = Number(params.page)
        const names = Array.from({ length: waiting }, (_, index) => `Phòng khám ${index + 1}`)
        const shown = names.slice((pageNumber - 1) * 10, pageNumber * 10)
        return pageOf(shown.map((clinicName) => adminClinic({ clinicId: clinicName, clinicName })), { pageNumber, totalRecords: waiting })
      },
      "POST /admin/clinics/Ph%C3%B2ng%20kh%C3%A1m%2011/approve": () => {
        waiting = 10
        return {}
      },
    })
    renderPage(<AdminClinicsPage />)
    await (await table()).findByText("Phòng khám 1")

    await userEvent.click(screen.getByRole("button", { name: "Trang sau" }))
    await (await table()).findByText("Phòng khám 11")
    await userEvent.click((await table()).getByRole("button", { name: "Duyệt" }))
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Duyệt" }))

    expect(await (await table()).findByText("Phòng khám 1")).toBeInTheDocument()
  })

  it("starts every rejection without a reason", async () => {
    const api = fakeApi({
      "GET /admin/clinics": pageOf([adminClinic(), adminClinic({ clinicId: "clinic-2", clinicName: "Phòng khám Lan" })]),
      "POST /admin/clinics/clinic-1/reject": {},
    })
    renderPage(<AdminClinicsPage />)
    await (await table()).findByText("Phòng khám Lan")

    await userEvent.click((await table()).getAllByRole("button", { name: "Từ chối" })[0])
    await userEvent.type(screen.getByRole("textbox"), "Thiếu giấy phép")
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Từ chối" }))
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument())
    await userEvent.click((await table()).getAllByRole("button", { name: "Từ chối" })[1])

    expect(screen.getByRole("textbox")).toHaveValue("")
    expect(api.callsTo("POST /admin/clinics/clinic-1/reject")[0].body).toEqual({ reason: "Thiếu giấy phép" })
  })

  it("says why a clinic was not rejected and keeps the reason", async () => {
    fakeApi({ "GET /admin/clinics": pageOf([adminClinic()]), "POST /admin/clinics/clinic-1/reject": new Refusal(503, "Máy chủ đang bận.") })
    renderPage(<AdminClinicsPage />)

    await userEvent.click(await (await table()).findByRole("button", { name: "Từ chối" }))
    await userEvent.type(screen.getByRole("textbox"), "Thiếu giấy phép")
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Từ chối" }))

    expect(await screen.findByText("Máy chủ đang bận.")).toBeInTheDocument()
    expect(screen.getByRole("textbox")).toHaveValue("Thiếu giấy phép")
  })
})
