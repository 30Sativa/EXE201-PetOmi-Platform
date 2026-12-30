import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicAppointmentsPage from "@/pages/dashboard/clinic/ClinicAppointmentsPage"
import { fakeApi, Refusal, type ApiCall } from "@/test/fakeApi"
import { pageOf } from "@/test/renderPage"

import { appointment, clinicOf, renderClinicPage } from "./clinicData"

const openPage = () => renderClinicPage(<ClinicAppointmentsPage />, CLINIC_PERMISSIONS.VIEW_APPOINTMENTS)

const setClock = (time: string) => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date(time))
}

const figure = (label: string) => within(screen.getByText(label, { selector: "p" }).parentElement!)

describe("ClinicAppointmentsPage", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("shows the new state when somebody else was faster", async () => {
    const api = fakeApi({
      "GET /clinic/my-clinic": clinicOf("Assistant"),
      "GET /appointments": pageOf([appointment({ status: "Pending" })]),
      "POST /appointments/a1/confirm": () => {
        api.answers["GET /appointments"] = pageOf([appointment({ status: "Cancelled" })])
        return new Refusal(409, "Lịch hẹn đã bị hủy.")
      },
    })
    openPage()

    await userEvent.click(await screen.findByRole("button", { name: "Xác nhận" }))
    await userEvent.click(screen.getAllByRole("button", { name: "Xác nhận" }).at(-1)!)

    expect(await screen.findByText("Lịch hẹn đã bị hủy.")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole("button", { name: "Từ chối" })).not.toBeInTheDocument())
    expect(screen.queryByText("Lịch sẽ chuyển sang trạng thái đã xác nhận.")).not.toBeInTheDocument()
  })

  it("sends the reason of a refused appointment", async () => {
    const api = fakeApi({
      "GET /clinic/my-clinic": clinicOf("Assistant"),
      "GET /appointments": pageOf([appointment({ status: "Pending" })]),
      "POST /appointments/a1/reject": null,
    })
    openPage()

    await userEvent.click(await screen.findByRole("button", { name: "Từ chối" }))
    const dialog = within(screen.getByRole("dialog"))
    expect(dialog.getByRole("button", { name: "Từ chối" })).toBeDisabled()
    await userEvent.type(dialog.getByRole("textbox"), " Bác sĩ nghỉ ")
    await userEvent.click(dialog.getByRole("button", { name: "Từ chối" }))

    expect(await screen.findByText("Đã từ chối lịch hẹn.")).toBeInTheDocument()
    expect(api.callsTo("POST /appointments/a1/reject")[0].body).toEqual({ reason: "Bác sĩ nghỉ" })
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("ends an emergency before midnight, because an appointment is on one day", async () => {
    setClock("2026-12-30T23:45:00")
    const api = fakeApi({
      "GET /clinic/my-clinic": clinicOf("Assistant"),
      "GET /appointments": pageOf([]),
      "GET /clinic/c1/pets/search": [],
      "POST /appointments/emergency/guest-intake": null,
    })
    openPage()

    await userEvent.click(await screen.findByRole("button", { name: "Cấp cứu" }))
    await userEvent.click(screen.getByRole("button", { name: "Pet mới / chưa có hồ sơ" }))
    await userEvent.type(screen.getByLabelText(/Tên chủ pet/), "Lan")
    await userEvent.type(screen.getByLabelText(/Số điện thoại/), "0909")
    await userEvent.type(screen.getByLabelText(/Tên pet/), "Mochi")
    await userEvent.click(screen.getByRole("button", { name: "Tạo cấp cứu" }))

    await waitFor(() => expect(api.callsTo("POST /appointments/emergency/guest-intake")).toHaveLength(1))
    expect(api.callsTo("POST /appointments/emergency/guest-intake")[0].body).toMatchObject({
      appointmentDate: "2026-12-30",
      startTime: "23:45",
      endTime: "23:59",
      ownerAddress: null,
    })
  })

  it("starts a walk-in at the time when the form is opened", async () => {
    setClock("2026-12-30T08:00:00")
    fakeApi({
      "GET /clinic/my-clinic": clinicOf("Assistant"),
      "GET /appointments": pageOf([]),
      "GET /clinic/c1/doctors": [],
      "GET /clinic/c1/public": { services: [] },
    })
    openPage()
    const open = await screen.findByRole("button", { name: "Khách vãng lai" })

    vi.setSystemTime(new Date("2026-12-31T10:15:00"))
    await userEvent.click(open)

    expect(screen.getByLabelText(/Ngày hẹn/)).toHaveValue("2026-12-31")
    expect(screen.getByLabelText(/Bắt đầu/)).toHaveValue("10:15")
    expect(screen.getByLabelText(/Kết thúc/)).toHaveValue("10:45")
  })

  it("counts all appointments, not only those of the page", async () => {
    const total = ({ params }: ApiCall) => (params.status === "Pending" ? 12 : params.status === "CheckedIn" ? 3 : params.date ? 7 : 160)
    fakeApi({
      "GET /clinic/my-clinic": clinicOf("Assistant"),
      "GET /appointments": (call: ApiCall) => pageOf([appointment()], { pageSize: Number(call.params.pageSize), totalRecords: total(call) }),
    })
    openPage()

    await screen.findByText("Pet mochi-00")
    expect(await figure("Chờ xác nhận").findByText("12")).toBeInTheDocument()
    expect(await figure("Đã check-in").findByText("3")).toBeInTheDocument()
    expect(await figure("Hôm nay").findByText("7")).toBeInTheDocument()
    expect(screen.getByText("160")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Trang sau" })).toBeEnabled()
  })

  it("offers the examination only to those who may write it", async () => {
    fakeApi({
      "GET /clinic/my-clinic": clinicOf("Assistant"),
      "GET /appointments": pageOf([appointment({ status: "CheckedIn" })]),
    })
    openPage()

    expect(await screen.findByRole("button", { name: "Hoàn thành" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Phiếu khám" })).not.toBeInTheDocument()
  })

  it("offers another try when the list cannot be loaded", async () => {
    const api = fakeApi({ "GET /clinic/my-clinic": clinicOf("Assistant"), "GET /appointments": new Refusal(500) })
    openPage()

    const retry = await screen.findByRole("button", { name: "Thử lại" })
    api.answers["GET /appointments"] = pageOf([appointment()])
    await userEvent.click(retry)

    expect(await screen.findByText("Pet mochi-00")).toBeInTheDocument()
  })
})
