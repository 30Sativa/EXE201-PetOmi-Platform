import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicDoctorsPage from "@/pages/dashboard/clinic/ClinicDoctorsPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import type { ClinicDoctorListItemResponse, DoctorScheduleResponse } from "@/types"

import { clinicOf, renderClinicPage } from "./clinicData"

const member = (vetClinicId: string, fullName: string, roleName = "PrimaryVet"): ClinicDoctorListItemResponse => ({
  vetClinicId, fullName, roleName, vetProfileId: `profile-${vetClinicId}`, userId: `user-${vetClinicId}`, avatarUrl: null, specialization: null,
})

const shift: DoctorScheduleResponse = {
  scheduleId: "s1", vetClinicId: "lan", dayOfWeek: 1, dayName: "Thứ Hai", startTime: "08:00:00", endTime: "12:00:00", isActive: true,
}

const answers = () => ({
  "GET /clinic/my-clinic": clinicOf("ClinicOwner"),
  "GET /clinic/c1/doctors": [member("owner", "Chủ", "ClinicOwner"), member("lan", "Lan")],
  "GET /clinic/c1/schedule": [shift],
})

const openPage = () => renderClinicPage(<ClinicDoctorsPage />, CLINIC_PERMISSIONS.MANAGE_STAFF)

describe("ClinicDoctorsPage", () => {
  it("does not go on planning shifts for somebody who was removed", async () => {
    const api = fakeApi({
      ...answers(),
      "POST /clinic/c1/staff/lan/deactivate": () => {
        api.answers["GET /clinic/c1/doctors"] = [member("owner", "Chủ", "ClinicOwner")]
        return null
      },
    })
    openPage()
    await userEvent.click((await screen.findAllByRole("button", { name: "Chọn lịch" }))[1])
    expect(screen.getByText("Đang chọn Lan")).toBeInTheDocument()

    await userEvent.click(screen.getAllByRole("button", { name: "Xóa khỏi phòng khám" })[1])
    await userEvent.click(screen.getByRole("button", { name: "Xóa nhân sự" }))

    expect(await screen.findByText("Đã xóa nhân sự khỏi phòng khám.")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText("Đang chọn Lan")).not.toBeInTheDocument())
    expect(screen.getByRole("button", { name: "Thêm ca trực" })).toBeDisabled()
  })

  it("sends no shift that ends before it starts", async () => {
    const api = fakeApi({ ...answers(), "POST /clinic/c1/staff/lan/schedule": shift })
    openPage()
    await userEvent.click((await screen.findAllByRole("button", { name: "Chọn lịch" }))[1])

    await userEvent.clear(screen.getByLabelText(/Kết thúc/))
    await userEvent.type(screen.getByLabelText(/Kết thúc/), "07:00")
    expect(screen.getByRole("alert")).toHaveTextContent("Phải sau giờ bắt đầu.")
    expect(screen.getByRole("button", { name: "Thêm ca trực" })).toBeDisabled()

    await userEvent.clear(screen.getByLabelText(/Kết thúc/))
    await userEvent.type(screen.getByLabelText(/Kết thúc/), "11:30")
    await userEvent.click(screen.getByRole("button", { name: "Thêm ca trực" }))
    await waitFor(() => expect(api.callsTo("POST /clinic/c1/staff/lan/schedule")).toHaveLength(1))
    expect(api.callsTo("POST /clinic/c1/staff/lan/schedule")[0].body).toEqual({ dayOfWeek: 1, startTime: "08:00", endTime: "11:30" })
  })

  it("does not say that nobody works here when a request failed", async () => {
    fakeApi({ ...answers(), "GET /clinic/c1/doctors": new Refusal(500), "GET /clinic/c1/schedule": new Refusal(500) })
    openPage()

    expect(await screen.findAllByRole("button", { name: "Thử lại" })).toHaveLength(2)
    expect(screen.queryByText("Chưa có nhân sự")).not.toBeInTheDocument()
  })
})
