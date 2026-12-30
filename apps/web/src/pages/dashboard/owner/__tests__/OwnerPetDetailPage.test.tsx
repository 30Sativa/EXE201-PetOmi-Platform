import { fireEvent, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import OwnerPetDetailPage from "@/pages/dashboard/owner/OwnerPetDetailPage"
import { fakeApi, pending, Refusal } from "@/test/fakeApi"

import { kindOfToast, mochi, mochisHealth, reminder } from "./ownerData"
import { owner, renderOwnerPage } from "./renderOwnerPage"

const PET = "/pets/mochi"

const answers = {
  "GET /pets": [mochi],
  [`GET ${PET}`]: mochi,
  [`GET ${PET}/health-profile`]: mochisHealth as unknown,
  [`GET ${PET}/weight-logs`]: [] as unknown,
  [`GET ${PET}/medical-records`]: [] as unknown,
  [`GET ${PET}/photos`]: [] as unknown,
  [`GET ${PET}/access`]: [] as unknown,
  [`GET ${PET}/health-shares`]: [] as unknown,
  "GET /reminders": [] as unknown,
}

const open = (user = owner) =>
  renderOwnerPage(<OwnerPetDetailPage />, { route: "/dashboard/owner/pets/mochi", path: "/dashboard/owner/pets/:petId", user })

const openTab = async (name: string) => userEvent.click(await screen.findByRole("tab", { name }))
const submitForm = (field: HTMLElement) => fireEvent.submit(field.closest("form")!)

describe("OwnerPetDetailPage", () => {
  afterEach(() => vi.useRealTimers())

  it("shows the pet while its health profile is still loading", async () => {
    fakeApi({ ...answers, [`GET ${PET}/health-profile`]: pending().answer })
    open()

    expect(await screen.findByText("Hồ sơ thú cưng")).toBeInTheDocument()
  })

  it("treats a pet without a health profile as normal", async () => {
    fakeApi({ ...answers, [`GET ${PET}/health-profile`]: new Refusal(404, "Hồ sơ sức khỏe chưa tồn tại.") })
    open()
    await openTab("Sức khỏe")

    expect(await screen.findByText("Chưa có hồ sơ sức khỏe")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Tạo" })).toBeInTheDocument()
  })

  it("does not call a health profile missing when it could not be loaded", async () => {
    const api = fakeApi({ ...answers, [`GET ${PET}/health-profile`]: new Refusal(500) })
    open()
    await openTab("Sức khỏe")

    const retry = await screen.findByRole("button", { name: "Thử lại" })
    expect(screen.queryByText("Chưa có hồ sơ sức khỏe")).not.toBeInTheDocument()

    api.answers[`GET ${PET}/health-profile`] = mochisHealth
    await userEvent.click(retry)
    expect(await screen.findByText("Hải sản")).toBeInTheDocument()
  })

  it("offers to load the pet again when that failed, and says when there is no such pet", async () => {
    const api = fakeApi({ ...answers, [`GET ${PET}`]: new Refusal(500) })
    open()

    const retry = await screen.findByRole("button", { name: "Thử lại" })
    api.answers[`GET ${PET}`] = new Refusal(404)
    await userEvent.click(retry)

    expect(await screen.findByText("Không tìm thấy thú cưng.")).toBeInTheDocument()
  })

  it("keeps the form open with what was typed when the health profile is refused", async () => {
    fakeApi({ ...answers, [`PUT ${PET}/health-profile`]: new Refusal(403, "Bạn không có quyền thực hiện thao tác này.") })
    open()
    await openTab("Sức khỏe")
    await userEvent.click(await screen.findByRole("button", { name: "Sửa" }))

    await userEvent.type(screen.getByLabelText("Bệnh mãn tính"), "Viêm da")
    submitForm(screen.getByLabelText("Bệnh mãn tính"))

    expect(await kindOfToast("Bạn không có quyền thực hiện thao tác này.")).toBe("error")
    expect(screen.getByLabelText("Bệnh mãn tính")).toHaveValue("Viêm da")
  })

  it("empties a text of the health profile", async () => {
    const api = fakeApi({ ...answers, [`PUT ${PET}/health-profile`]: { ...mochisHealth, allergies: "" } })
    open()
    await openTab("Sức khỏe")
    await userEvent.click(await screen.findByRole("button", { name: "Sửa" }))

    await userEvent.clear(screen.getByLabelText("Dị ứng"))
    submitForm(screen.getByLabelText("Dị ứng"))

    // The API keeps what is null and empties what is "".
    await waitFor(() => expect(api.callsTo(`PUT ${PET}/health-profile`)[0]?.body).toMatchObject({ allergies: "", color: "Vàng cỏ" }))
    await waitFor(() => expect(screen.queryByLabelText("Dị ứng")).not.toBeInTheDocument())
  })

  it("asks for a weight at the time here, and understands a comma", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-10T23:30:00Z") })
    const api = fakeApi({ ...answers, [`POST ${PET}/weight-logs`]: {} })
    open()
    await openTab("Cân nặng")
    await userEvent.click(await screen.findByRole("button", { name: "Ghi nhận" }))

    const time = screen.getByLabelText(/Ngày giờ đo/)
    expect(time).toHaveValue("2026-06-11T06:30")
    await userEvent.type(screen.getByLabelText(/Cân nặng \(kg\)/), "4,5")
    submitForm(time)

    await waitFor(() =>
      expect(api.callsTo(`POST ${PET}/weight-logs`)[0]?.body).toMatchObject({ weightKg: 4.5, measuredAt: "2026-06-10T23:30:00.000Z" }),
    )
  })

  it("says why a weight was refused", async () => {
    fakeApi({ ...answers, [`POST ${PET}/weight-logs`]: new Refusal(400, "Thời điểm đo cân không thể trong tương lai.") })
    open()
    await openTab("Cân nặng")
    await userEvent.click(await screen.findByRole("button", { name: "Ghi nhận" }))
    await userEvent.type(screen.getByLabelText(/Cân nặng \(kg\)/), "4")
    submitForm(screen.getByLabelText(/Ngày giờ đo/))

    expect(await kindOfToast("Thời điểm đo cân không thể trong tương lai.")).toBe("error")
  })

  it("accepts a medical record of today before 7 in the morning, and then shows the reminders made from it", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-10T23:30:00Z") })
    const api = fakeApi({ ...answers, [`POST ${PET}/medical-records`]: {} })
    open()
    await openTab("Nhắc nhở")
    await screen.findByText("Chưa có nhắc nhở nào")

    await openTab("Hồ sơ y tế")
    await userEvent.click(await screen.findByRole("button", { name: "Thêm hồ sơ" }))
    const title = screen.getByLabelText(/Tiêu đề/)
    expect(screen.getByLabelText(/Ngày ghi nhận/)).toHaveValue("2026-06-11")
    expect(screen.getByLabelText(/Ngày ghi nhận/)).toHaveAttribute("max", "2026-06-11")
    await userEvent.type(title, "Tiêm dại")
    api.answers["GET /reminders"] = [reminder({ title: "Tiêm nhắc lại" })]
    submitForm(title)
    await waitFor(() => expect(title).not.toBeInTheDocument())

    await openTab("Nhắc nhở")
    expect(await screen.findByText("Tiêm nhắc lại")).toBeInTheDocument()
  })

  it("leaves out what was not filled in, so that the reminders are named after the title", async () => {
    const api = fakeApi({ ...answers, [`POST ${PET}/medical-records`]: {} })
    open()
    await openTab("Hồ sơ y tế")
    await userEvent.click(await screen.findByRole("button", { name: "Thêm hồ sơ" }))
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Dùng thuốc" }))
    await userEvent.type(screen.getByLabelText(/Tiêu đề/), "Amoxicillin 7 ngày")
    submitForm(screen.getByLabelText(/Tiêu đề/))

    await waitFor(() => expect(api.callsTo(`POST ${PET}/medical-records`)).toHaveLength(1))
    expect(api.callsTo(`POST ${PET}/medical-records`)[0].body).toEqual({
      recordType: "Medication", title: "Amoxicillin 7 ngày", recordDate: expect.any(String),
    })
  })

  it("empties a text of a medical record", async () => {
    const record = {
      medicalRecordId: "m1", petId: "mochi", recordType: "Visit", title: "Khám da", description: "Nổi mẩn", recordDate: "2026-05-01",
      vetName: "Minh", clinicName: null, medicationName: null, dosage: null, startDate: null, endDate: null, attachmentUrl: null,
      createdAt: "2026-05-01T00:00:00Z", updatedAt: null,
    }
    const api = fakeApi({ ...answers, [`GET ${PET}/medical-records`]: [record], [`PUT ${PET}/medical-records/m1`]: record })
    open()
    await openTab("Hồ sơ y tế")
    await userEvent.click(await screen.findByRole("button", { name: "Sửa Khám da" }))
    await userEvent.clear(screen.getByLabelText("Mô tả"))
    submitForm(screen.getByLabelText("Mô tả"))

    await waitFor(() =>
      expect(api.callsTo(`PUT ${PET}/medical-records/m1`)[0]?.body).toMatchObject({ description: "", vetName: "Minh", title: "Khám da" }),
    )
  })

  it("revokes an expired access, and says why when that is refused", async () => {
    const access = {
      petUserAccessId: "x1", petId: "mochi", userId: "u2", accessRole: "Viewer", grantedByUserId: "u1",
      expiresAt: "2026-01-01T00:00:00Z", isExpired: true, createdAt: "2025-12-01T00:00:00Z",
    }
    const api = fakeApi({ ...answers, [`GET ${PET}/access`]: [access], [`DELETE ${PET}/access/x1`]: new Refusal(500, "Hệ thống đang bận.") })
    open()
    await openTab("Chia sẻ")

    await userEvent.click(await screen.findByRole("button", { name: /Thu hồi/ }))
    await userEvent.click(screen.getAllByRole("button", { name: "Thu hồi" }).at(-1)!)
    expect(await kindOfToast("Hệ thống đang bận.")).toBe("error")

    api.answers[`DELETE ${PET}/access/x1`] = null
    api.answers[`GET ${PET}/access`] = []
    await userEvent.click(screen.getAllByRole("button", { name: "Thu hồi" }).at(-1)!)
    expect(await screen.findByText("Chưa có ai được chia sẻ quyền truy cập")).toBeInTheDocument()
  })

  it("does not offer what only the owner may do on a pet that was shared", async () => {
    fakeApi(answers)
    open({ ...owner, id: "somebody-else" })
    await screen.findByText("Hồ sơ thú cưng")

    expect(screen.queryByRole("button", { name: "Xóa" })).not.toBeInTheDocument()
    expect(screen.queryByRole("tab", { name: "Chia sẻ" })).not.toBeInTheDocument()
  })

  it("shows only the reminders of this pet and says why one could not be switched off", async () => {
    fakeApi({
      ...answers,
      "GET /reminders": [reminder(), reminder({ reminderId: "r2", petId: "luna", title: "Tắm cho Luna" })],
      "POST /reminders/r1/toggle": new Refusal(409, "Nhắc nhở đã được gửi."),
      "POST /reminders/r1/dismiss": new Refusal(400, "Reminder này đã bị bỏ qua trước đó."),
    })
    open()
    await openTab("Nhắc nhở")

    expect(await screen.findByText("Tẩy giun cho Mochi")).toBeInTheDocument()
    expect(screen.queryByText("Tắm cho Luna")).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("switch"))
    expect(await kindOfToast("Nhắc nhở đã được gửi.")).toBe("error")

    await userEvent.click(screen.getByTitle("Bỏ qua nhắc nhở"))
    await userEvent.click(screen.getByRole("button", { name: "Bỏ qua" }))
    expect(await kindOfToast("Reminder này đã bị bỏ qua trước đó.")).toBe("error")
  })

  it("goes back to the list after deleting, and says why when it is refused", async () => {
    const api = fakeApi({ ...answers, [`DELETE ${PET}`]: new Refusal(500, "Hệ thống đang bận.") })
    open()

    await userEvent.click(await screen.findByRole("button", { name: "Xóa" }))
    await userEvent.click(screen.getAllByRole("button", { name: "Xóa" }).at(-1)!)
    expect(await kindOfToast("Hệ thống đang bận.")).toBe("error")

    api.answers[`DELETE ${PET}`] = null
    await userEvent.click(screen.getAllByRole("button", { name: "Xóa" }).at(-1)!)
    expect(await screen.findByText("trang /dashboard/owner/pets")).toBeInTheDocument()
  })

  it("closes the form after editing and shows the new values at once", async () => {
    const api = fakeApi({ ...answers, [`PUT ${PET}`]: mochi })
    open()
    await userEvent.click(await screen.findByRole("button", { name: "Chỉnh sửa" }))
    const colour = await screen.findByLabelText(/Màu lông/)
    api.answers[`GET ${PET}/health-profile`] = { ...mochisHealth, color: "Trắng" }
    submitForm(colour)

    expect(await kindOfToast("Cập nhật thú cưng thành công!")).toBe("success")
    await waitFor(() => expect(colour).not.toBeInTheDocument())
    const facts = screen.getByText("Hồ sơ thú cưng").closest("section")!
    expect(await within(facts).findByText("Trắng")).toBeInTheDocument()
  })
})
