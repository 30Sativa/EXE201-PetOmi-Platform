import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicProfilePage from "@/pages/dashboard/clinic/ClinicProfilePage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { pageOf } from "@/test/renderPage"
import type { ClinicSearchResult } from "@/types"

import { clinicOf, publicProfile, renderClinicPage } from "./clinicData"

const found: ClinicSearchResult = {
  clinicId: "c1", clinicName: "PetCare", address: null, logoUrl: null, description: null, openingHours: null, distanceKm: null,
  latitude: 10.5, longitude: 106.7, appointmentBufferMins: 0,
}

const answers = () => ({
  "GET /clinic/my-clinic": clinicOf("ClinicOwner"),
  "GET /clinic/c1/public": publicProfile({ description: "Khám chó mèo", openingHours: "Cả ngày trừ lễ" }),
  "GET /public/clinics": pageOf([{ ...found, clinicId: "c2", latitude: 1 }, found]),
})

const openPage = () => renderClinicPage(<ClinicProfilePage />, CLINIC_PERMISSIONS.EDIT_INFO)

describe("ClinicProfilePage", () => {
  it("shows the saved location and keeps a break of 0 minutes", async () => {
    const api = fakeApi({ ...answers(), "PATCH /clinic/c1/location": { ...found } })
    openPage()

    const latitude = await screen.findByLabelText(/Vĩ độ/)
    expect(latitude).toHaveValue("10.5")
    expect(screen.getByLabelText(/Khoảng nghỉ/)).toHaveValue("0")

    await userEvent.clear(latitude)
    await userEvent.type(latitude, "10,77")
    await userEvent.click(screen.getByRole("button", { name: "Lưu khu vực" }))
    await waitFor(() => expect(api.callsTo("PATCH /clinic/c1/location")).toHaveLength(1))
    expect(api.callsTo("PATCH /clinic/c1/location")[0].body).toEqual({ latitude: 10.77, longitude: 106.7, appointmentBufferMins: 0 })
  })

  it("sends no location that it cannot read", async () => {
    const api = fakeApi({ ...answers(), "PATCH /clinic/c1/location": { ...found } })
    openPage()
    await userEvent.type(await screen.findByLabelText(/Vĩ độ/), "abc")
    await userEvent.click(screen.getByRole("button", { name: "Lưu khu vực" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("Nhập số từ -90 đến 90.")
    expect(api.callsTo("PATCH /clinic/c1/location")).toHaveLength(0)
  })

  it("keeps what is typed in the profile while the location is saved", async () => {
    fakeApi({ ...answers(), "PATCH /clinic/c1/location": { ...found } })
    openPage()
    const name = await screen.findByLabelText(/Tên phòng khám/)
    await userEvent.clear(name)
    await userEvent.type(name, "PetCare Quận 1")
    await screen.findByLabelText(/Vĩ độ/)
    await userEvent.click(screen.getByRole("button", { name: "Lưu khu vực" }))

    expect(await screen.findByText("Đã cập nhật khu vực đặt lịch.")).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.getByLabelText(/Tên phòng khám/)).toHaveValue("PetCare Quận 1")
  })

  it("empties a field of the profile", async () => {
    const api = fakeApi({ ...answers(), "PUT /clinic/c1/info": clinicOf("ClinicOwner") })
    openPage()
    await userEvent.clear(await screen.findByLabelText(/Số điện thoại/))
    await userEvent.click(screen.getByRole("button", { name: "Lưu hồ sơ" }))

    await waitFor(() => expect(api.callsTo("PUT /clinic/c1/info")).toHaveLength(1))
    expect(api.callsTo("PUT /clinic/c1/info")[0].body).toEqual({
      clinicName: null, address: null, phone: "", email: null, logoUrl: null, logoCloudinaryPublicId: null, description: null, openingHours: null,
    })
  })

  it("does not write back what a colleague has changed meanwhile", async () => {
    const api = fakeApi({ ...answers(), "PUT /clinic/c1/info": clinicOf("ClinicOwner") })
    const { queryClient } = openPage()
    const phone = await screen.findByLabelText(/Số điện thoại/)
    api.answers["GET /clinic/c1/public"] = publicProfile({ description: "Mô tả mới của đồng nghiệp" })
    await queryClient.invalidateQueries()

    await userEvent.type(phone, "9")
    await userEvent.click(screen.getByRole("button", { name: "Lưu hồ sơ" }))

    await waitFor(() => expect(api.callsTo("PUT /clinic/c1/info")).toHaveLength(1))
    expect(api.callsTo("PUT /clinic/c1/info")[0].body).toMatchObject({ description: null })
  })

  it("keeps the location on the screen when the clinic gets another name", async () => {
    let name = "PetCare"
    const api = fakeApi({
      ...answers(),
      "GET /clinic/my-clinic": () => ({ ...clinicOf("ClinicOwner"), clinicName: name }),
      "GET /public/clinics": ({ params }: { params: Record<string, unknown> }) => pageOf(params.keyword === name ? [{ ...found, clinicName: name }] : []),
      "PUT /clinic/c1/info": () => {
        name = "Sài Gòn Pet"
        return { ...clinicOf("ClinicOwner"), clinicName: name }
      },
    })
    openPage()
    const latitude = await screen.findByLabelText(/Vĩ độ/)
    await userEvent.type(latitude, "9")
    const nameField = screen.getByLabelText(/Tên phòng khám/)
    await userEvent.clear(nameField)
    await userEvent.type(nameField, "Sài Gòn Pet")
    await userEvent.click(screen.getByRole("button", { name: "Lưu hồ sơ" }))

    await waitFor(() => expect(api.callsTo("GET /public/clinics").at(-1)?.params.keyword).toBe("Sài Gòn Pet"))
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.getByLabelText(/Vĩ độ/)).toHaveValue("10.59")
  })

  it("offers no form with empty fields when the profile did not load", async () => {
    fakeApi({ ...answers(), "GET /clinic/c1/public": new Refusal(500) })
    openPage()

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Lưu hồ sơ" })).not.toBeInTheDocument()
  })
})
