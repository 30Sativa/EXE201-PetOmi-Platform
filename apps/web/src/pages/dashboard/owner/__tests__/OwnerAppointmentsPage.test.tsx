import { fireEvent, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import OwnerAppointmentsPage from "@/pages/dashboard/owner/OwnerAppointmentsPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { pageOf } from "@/test/renderPage"

import { appointment, kindOfToast, luna, mochi } from "./ownerData"
import { renderOwnerPage } from "./renderOwnerPage"

const clinic = (clinicId: string, clinicName: string) => ({ clinicId, clinicName, address: "12 Lê Lợi" })
const doctor = (vetClinicId: string, fullName: string) => ({ vetClinicId, fullName, avatarUrl: null, specialization: null })
const slot = (startTime: string, endTime: string, isAvailable = true) => ({ vetClinicId: "v1", startTime, endTime, isAvailable })

const answers = {
  "GET /pets": [mochi, luna],
  "GET /appointments/owner": pageOf([appointment()]) as unknown,
  "GET /public/clinics": pageOf([clinic("c1", "Thú y Bình An"), clinic("c2", "Thú y Hoa Mai")]) as unknown,
  "GET /appointments/owner/doctors": ({ params }: { params: Record<string, unknown> }) =>
    params.clinicId === "c1" ? [doctor("v1", "BS. Minh"), doctor("v2", "BS. Lan")] : [doctor("v3", "BS. Hùng")],
  "GET /appointments/owner/available-slots": [slot("09:00:00", "09:30:00"), slot("16:00:00", "16:30:00"), slot("17:00:00", "17:30:00", false)] as unknown,
}

const user = userEvent.setup({ delay: null })
const click = async (name: string | RegExp) => user.click(await screen.findByRole("button", { name }))

/** Clicks through the first steps of the booking: the clinic, the pet and the doctor. */
async function chooseTheDoctor() {
  await click("Đặt lịch hẹn")
  await click(/Thú y Bình An/)
  await click("Tiếp tục")
  await click(/Mochi/)
  await click("Tiếp tục")
  await click(/BS. Minh/)
}

async function chooseUpToTheDay() {
  await chooseTheDoctor()
  await click("Tiếp tục")
  await click("Khám tổng quát")
  await click("Tiếp tục")
}

const dateField = () => document.querySelector<HTMLInputElement>('input[type="date"]')!
const chooseDay = (value: string) => fireEvent.change(dateField(), { target: { value } })

describe("OwnerAppointmentsPage", () => {
  // 10:00 on 10 June here.
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-10T03:00:00Z") })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it("keeps today's appointment upcoming and changeable until it starts", async () => {
    fakeApi({
      ...answers,
      "GET /appointments/owner": pageOf([
        appointment(),
        appointment({ appointmentId: "a2", petId: "luna", startTime: "09:00:00", endTime: "09:30:00" }),
      ]),
    })
    renderOwnerPage(<OwnerAppointmentsPage />)
    await user.click(await screen.findByRole("tab", { name: "Sắp tới" }))

    expect(await screen.findByText("Mochi")).toBeInTheDocument()
    expect(screen.queryByText("Luna")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Hủy" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Đổi lịch" })).toBeInTheDocument()
    expect(screen.getByText("Khám tổng quát")).toBeInTheDocument()
  })

  it("says why an appointment could not be cancelled and shows how it is now", async () => {
    const api = fakeApi({ ...answers, "POST /appointments/owner/a1/cancel": new Refusal(409, "Lịch hẹn đã được hoàn tất.") })
    renderOwnerPage(<OwnerAppointmentsPage />)
    await click("Hủy")
    api.answers["GET /appointments/owner"] = pageOf([appointment({ status: "Completed" })])
    await user.click(screen.getByRole("button", { name: "Hủy lịch hẹn" }))

    expect(await kindOfToast("Lịch hẹn đã được hoàn tất.")).toBe("error")
    expect(await screen.findByText("Hoàn thành", { selector: "span" })).toBeInTheDocument()
  })

  it("loads older appointments on demand", async () => {
    const api = fakeApi({
      ...answers,
      "GET /appointments/owner": ({ params }: { params: Record<string, unknown> }) =>
        params.page === 2
          ? pageOf([appointment({ appointmentId: "a9", petId: "luna", appointmentDate: "2025-01-05" })], { pageNumber: 2, pageSize: 1, totalRecords: 2 })
          : pageOf([appointment()], { pageNumber: 1, pageSize: 1, totalRecords: 2 }),
    })
    renderOwnerPage(<OwnerAppointmentsPage />)
    await screen.findByText("Mochi")

    await click(/Tải thêm/)
    expect(await screen.findByText("Luna")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Tải thêm/ })).not.toBeInTheDocument()
    expect(api.callsTo("GET /appointments/owner").at(-1)?.params).toMatchObject({ page: 2 })
  })

  it("offers to load the appointments again when that failed", async () => {
    const api = fakeApi({ ...answers, "GET /appointments/owner": new Refusal(500) })
    renderOwnerPage(<OwnerAppointmentsPage />)

    const retry = await screen.findByRole("button", { name: "Thử lại" })
    api.answers["GET /appointments/owner"] = pageOf([appointment()])
    await user.click(retry)
    expect(await screen.findByText("Mochi")).toBeInTheDocument()
  })

  it("offers only days and times that are still to come here", async () => {
    vi.setSystemTime(new Date("2026-06-10T03:00:00Z"))
    fakeApi(answers)
    renderOwnerPage(<OwnerAppointmentsPage />)
    await chooseUpToTheDay()

    expect(dateField()).toHaveAttribute("min", "2026-06-10")
    expect(dateField()).toHaveAttribute("max", "2026-07-10")
    chooseDay("2026-06-10")
    expect(await screen.findByRole("button", { name: "16:00" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "09:00" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "17:00" })).not.toBeInTheDocument()
  })

  it("forgets the time of another doctor", async () => {
    fakeApi(answers)
    renderOwnerPage(<OwnerAppointmentsPage />)
    await chooseUpToTheDay()
    chooseDay("2026-06-11")
    await click("09:00")
    expect(screen.getByRole("button", { name: "Tiếp tục" })).toBeEnabled()

    await click("Quay lại")
    await click("Quay lại")
    await click(/BS. Lan/)
    await click("Tiếp tục")
    await click("Tiếp tục")
    await screen.findByRole("button", { name: "09:00" })
    expect(screen.getByRole("button", { name: "Tiếp tục" })).toBeDisabled()
  })

  it("forgets the doctor of another clinic", async () => {
    fakeApi(answers)
    renderOwnerPage(<OwnerAppointmentsPage />)
    await chooseTheDoctor()
    await click("Quay lại")
    await click("Quay lại")
    await click(/Thú y Hoa Mai/)
    await click("Tiếp tục")
    await click("Tiếp tục")
    expect(await screen.findByRole("button", { name: /BS. Hùng/ })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Tiếp tục" })).toBeDisabled()
  })

  it("goes back to the choice of the time, with fresh times, when somebody else was faster", async () => {
    const api = fakeApi({ ...answers, "POST /appointments/owner/book": new Refusal(409, "Bác sĩ đã có lịch hẹn vào giờ này.") })
    renderOwnerPage(<OwnerAppointmentsPage />)
    await chooseUpToTheDay()
    chooseDay("2026-06-11")
    await click("09:00")
    await click("Tiếp tục")
    api.answers["GET /appointments/owner/available-slots"] = [slot("09:00:00", "09:30:00", false), slot("16:00:00", "16:30:00")]
    await click("Xác nhận đặt lịch")

    expect(await screen.findByRole("alert")).toHaveTextContent("Bác sĩ đã có lịch hẹn vào giờ này.")
    await waitFor(() => expect(screen.queryByRole("button", { name: "09:00" })).not.toBeInTheDocument())
    expect(screen.getByRole("button", { name: "Tiếp tục" })).toBeDisabled()

    api.answers["POST /appointments/owner/book"] = appointment()
    await click("16:00")
    await click("Tiếp tục")
    await click("Xác nhận đặt lịch")
    expect(await kindOfToast("Đặt lịch hẹn thành công!")).toBe("success")
    expect(api.callsTo("POST /appointments/owner/book").at(-1)?.body).toEqual({
      clinicId: "c1", vetClinicId: "v1", petId: "mochi", appointmentDate: "2026-06-11", startTime: "16:00:00", appointmentType: "Checkup",
    })
    expect(api.callsTo("GET /appointments/owner").length).toBeGreaterThan(1)
  })

  it("does not say that there are no clinics when they could not be loaded", async () => {
    fakeApi({ ...answers, "GET /public/clinics": new Refusal(500) })
    renderOwnerPage(<OwnerAppointmentsPage />)
    await click("Đặt lịch hẹn")

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Không tìm thấy phòng khám nào.")).not.toBeInTheDocument()
  })

  it("lets the owner choose another time when a change of time is refused", async () => {
    const api = fakeApi({ ...answers, "POST /appointments/owner/a1/reschedule": new Refusal(409, "Khung giờ đã được đặt.") })
    renderOwnerPage(<OwnerAppointmentsPage />)
    await click("Đổi lịch")
    chooseDay("2026-06-11")
    await click("09:00")
    api.answers["GET /appointments/owner/available-slots"] = [slot("16:00:00", "16:30:00")]
    await click("Xác nhận đổi lịch")

    expect(await screen.findByRole("alert")).toHaveTextContent("Khung giờ đã được đặt.")
    await waitFor(() => expect(screen.queryByRole("button", { name: "09:00" })).not.toBeInTheDocument())
    expect(screen.getByRole("button", { name: "Xác nhận đổi lịch" })).toBeDisabled()

    api.answers["POST /appointments/owner/a1/reschedule"] = appointment()
    await click("16:00")
    await click("Xác nhận đổi lịch")
    expect(await kindOfToast("Đổi lịch hẹn thành công!")).toBe("success")
    expect(api.callsTo("POST /appointments/owner/a1/reschedule").at(-1)?.body).toEqual({
      newDate: "2026-06-11", newStartTime: "16:00:00", newEndTime: "16:30:00",
    })
  })

  it("still shows the search when the owner comes back to the clinics", async () => {
    fakeApi(answers)
    renderOwnerPage(<OwnerAppointmentsPage />)
    await click("Đặt lịch hẹn")
    await user.type(screen.getByLabelText("Tìm phòng khám"), "bình an")
    await click(/Thú y Bình An/)
    await click("Tiếp tục")
    await click("Quay lại")

    expect(screen.getByLabelText("Tìm phòng khám")).toHaveValue("bình an")
  })

  it("offers the times that are still to come at the clinic, wherever the owner is", async () => {
    vi.stubEnv("TZ", "Asia/Tokyo")
    // 14:00 in Vietnam, 16:00 in Tokyo.
    vi.setSystemTime(new Date("2026-06-10T07:00:00Z"))
    fakeApi({ ...answers, "GET /appointments/owner/available-slots": [slot("13:00:00", "13:30:00"), slot("15:00:00", "15:30:00")] })
    renderOwnerPage(<OwnerAppointmentsPage />)
    await chooseUpToTheDay()
    chooseDay("2026-06-10")

    expect(await screen.findByRole("button", { name: "15:00" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "13:00" })).not.toBeInTheDocument()
  })

  it("searches for a clinic only after the typing has stopped", async () => {
    const api = fakeApi(answers)
    renderOwnerPage(<OwnerAppointmentsPage />)
    await click("Đặt lịch hẹn")
    await screen.findByRole("button", { name: /Thú y Bình An/ })
    const search = within(document.body).getByPlaceholderText("Tìm kiếm phòng khám...")
    await user.type(search, "hoa mai")

    await waitFor(() => expect(api.callsTo("GET /public/clinics").at(-1)?.params).toMatchObject({ keyword: "hoa mai" }))
    expect(api.callsTo("GET /public/clinics").length).toBeLessThanOrEqual(2)
  })
})
