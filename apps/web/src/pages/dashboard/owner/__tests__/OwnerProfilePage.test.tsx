import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import OwnerProfilePage from "@/pages/dashboard/owner/OwnerProfilePage"
import { fakeApi, Refusal } from "@/test/fakeApi"

import { renderOwnerPage } from "./renderOwnerPage"

const profile = {
  profileId: "p1", userId: "u1", fullName: "Lê Thị Mai", phone: "0901234567", avatarUrl: null, dateOfBirth: "1995-03-08", gender: "Female",
  address: "Đà Lạt", createdAt: "2026-01-01T00:00:00Z", updatedAt: null,
}

const save = () => userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }))

describe("OwnerProfilePage", () => {
  it("saves the changes", async () => {
    const api = fakeApi({ "GET /profile": profile, "PUT /profile": profile })
    renderOwnerPage(<OwnerProfilePage />)
    const name = await screen.findByLabelText(/Họ và tên/)
    await userEvent.clear(name)
    await userEvent.type(name, "Lê Mai")
    await save()

    expect(await screen.findByText("Đã cập nhật hồ sơ.")).toBeInTheDocument()
    expect(api.callsTo("PUT /profile")[0].body).toEqual({
      fullName: "Lê Mai", phone: "0901234567", dateOfBirth: "1995-03-08", address: "Đà Lạt",
    })
  })

  it("names the picture for the API, so that it can delete it later", async () => {
    URL.createObjectURL = () => "blob:preview"
    URL.revokeObjectURL = () => {}
    const api = fakeApi({
      "GET /profile": profile, "PUT /profile": profile, "POST /images": { secureUrl: "https://cdn.test/mai.png", publicId: "users/mai", format: "png" },
    })
    const { container } = renderOwnerPage(<OwnerProfilePage />)
    await screen.findByLabelText(/Họ và tên/)
    await userEvent.upload(container.querySelector<HTMLInputElement>('input[type="file"]')!, new File(["x"], "mai.png", { type: "image/png" }))
    await save()

    expect(await screen.findByText("Đã cập nhật hồ sơ.")).toBeInTheDocument()
    expect(api.callsTo("PUT /profile")[0].body).toMatchObject({ avatarUrl: "https://cdn.test/mai.png", avatarCloudinaryPublicId: "users/mai" })
  })

  it("shows the reason when the API refuses", async () => {
    fakeApi({ "GET /profile": profile, "PUT /profile": new Refusal(409, "Số điện thoại đã được dùng.") })
    renderOwnerPage(<OwnerProfilePage />)
    await screen.findByLabelText(/Họ và tên/)
    await save()

    expect(await screen.findByText("Số điện thoại đã được dùng.")).toBeInTheDocument()
  })

  it("asks for a phone number the API accepts", async () => {
    const api = fakeApi({ "GET /profile": profile, "PUT /profile": profile })
    renderOwnerPage(<OwnerProfilePage />)
    const phone = await screen.findByLabelText(/Số điện thoại/)
    await userEvent.clear(phone)
    await userEvent.type(phone, "0901-abc-567")
    await save()

    expect(await screen.findByText("Số điện thoại không hợp lệ")).toBeInTheDocument()
    expect(api.callsTo("PUT /profile")).toHaveLength(0)
  })

  it("does not show an empty form when the profile could not be loaded", async () => {
    fakeApi({ "GET /profile": new Refusal(500) })
    renderOwnerPage(<OwnerProfilePage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByLabelText(/Họ và tên/)).not.toBeInTheDocument()
  })
})
