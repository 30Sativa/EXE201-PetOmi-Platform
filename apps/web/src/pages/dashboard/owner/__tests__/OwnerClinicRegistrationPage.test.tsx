import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import OwnerClinicRegistrationPage from "@/pages/dashboard/owner/OwnerClinicRegistrationPage"
import { fakeApi, Refusal } from "@/test/fakeApi"

import { renderOwnerPage } from "./renderOwnerPage"

const clinic = {
  clinicId: "c1", clinicName: "PetCare Đà Lạt", address: "12 Hồ Tùng Mậu", phone: "0901234567", email: "chao@petcare.test",
  licenseNumber: null, licenseImageUrl: "https://files.test/license.pdf", logoUrl: null, status: "Pending", rejectedReason: null,
  createdAt: "2026-05-31T18:00:00Z", updatedAt: null, clinicPermissions: [],
}
const upload = { secureUrl: "https://files.test/license.png", publicId: "license-1", fileName: "l.png", fileSizeBytes: 1, width: 1, height: 1, format: "png" }

const answers = (changes = {}) => ({ "GET /clinic/my-clinic": null as unknown, "POST /images": upload, ...changes })

const submit = () => userEvent.click(screen.getByRole("button", { name: /Gửi hồ sơ phòng khám/ }))

async function fillIn(container: HTMLElement) {
  await userEvent.type(await screen.findByLabelText(/Tên phòng khám/), "PetCare Đà Lạt")
  await userEvent.type(screen.getByLabelText(/Email phòng khám/), "chao@petcare.test")
  await userEvent.type(screen.getByLabelText(/Số điện thoại/), "0901234567")
  await userEvent.selectOptions(screen.getByLabelText(/Tỉnh\/Thành phố/), "Tỉnh Lâm Đồng")
  await userEvent.selectOptions(screen.getByLabelText(/Phường\/Xã/), "Phường Lâm Viên - Đà Lạt")
  await userEvent.type(screen.getByLabelText(/Số nhà, tên đường/), "12 Hồ Tùng Mậu")
  await userEvent.upload(container.querySelector<HTMLInputElement>("input[type=file]")!, new File(["x"], "l.png", { type: "image/png" }))
  await screen.findByAltText("Ảnh xem trước")
}

describe("OwnerClinicRegistrationPage", () => {
  it("does not offer the form when it is not known whether there is a clinic already", async () => {
    const api = fakeApi(answers({ "GET /clinic/my-clinic": new Refusal(500) }))
    renderOwnerPage(<OwnerClinicRegistrationPage />)
    const retry = await screen.findByRole("button", { name: "Thử lại" })
    expect(screen.queryByLabelText(/Tên phòng khám/)).not.toBeInTheDocument()

    api.answers["GET /clinic/my-clinic"] = clinic
    await userEvent.click(retry)
    expect(await screen.findByText("PetCare Đà Lạt")).toBeInTheDocument()
  })

  it("registers a clinic anywhere in the country", async () => {
    const api = fakeApi(answers({ "POST /clinic": { clinicId: "c1", vetProfileId: "v1" } }))
    const { container } = renderOwnerPage(<OwnerClinicRegistrationPage />)
    await fillIn(container)
    api.answers["GET /clinic/my-clinic"] = clinic
    await submit()

    expect(await screen.findByText("Đang chờ duyệt")).toBeInTheDocument()
    expect(api.callsTo("POST /clinic")[0].body).toEqual({
      clinicName: "PetCare Đà Lạt", email: "chao@petcare.test", phone: "0901234567",
      address: "12 Hồ Tùng Mậu, Phường Lâm Viên - Đà Lạt, Tỉnh Lâm Đồng",
      licenseImageUrl: upload.secureUrl, licenseCloudinaryPublicId: upload.publicId, logoUrl: null, logoCloudinaryPublicId: null,
    })
  })

  it("says what is missing and sends nothing", async () => {
    const api = fakeApi(answers())
    renderOwnerPage(<OwnerClinicRegistrationPage />)
    await userEvent.type(await screen.findByLabelText(/Email phòng khám/), "khong-phai-email")
    await submit()

    expect(await screen.findByText("Tên phòng khám cần có ít nhất 2 ký tự.")).toBeInTheDocument()
    expect(screen.getByText("Email chưa đúng định dạng.")).toBeInTheDocument()
    expect(screen.getByText("Chọn tỉnh/thành phố.")).toBeInTheDocument()
    expect(screen.getByText("Upload ảnh giấy phép để admin có thể đối chiếu.")).toBeInTheDocument()
    expect(api.callsTo("POST /clinic")).toHaveLength(0)
  })

  it("keeps the form and shows the reason when the API refuses", async () => {
    fakeApi(answers({ "POST /clinic": new Refusal(409, "Số điện thoại đã được phòng khám khác dùng.") }))
    const { container } = renderOwnerPage(<OwnerClinicRegistrationPage />)
    await fillIn(container)
    await submit()

    await waitFor(() => expect(screen.getAllByText("Số điện thoại đã được phòng khám khác dùng.")).not.toHaveLength(0))
    expect(screen.getByLabelText(/Tên phòng khám/)).toHaveValue("PetCare Đà Lạt")
  })
})
