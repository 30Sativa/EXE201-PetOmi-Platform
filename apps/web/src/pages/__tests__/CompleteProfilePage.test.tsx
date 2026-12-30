import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Route, Routes } from "react-router-dom"
import { describe, expect, it } from "vitest"

import CompleteProfilePage from "@/pages/CompleteProfilePage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const COMPLETE = "POST /profile/complete"

const renderForm = () =>
  renderPage(
    <Routes>
      <Route path="/complete-profile" element={<CompleteProfilePage />} />
      <Route path="/dashboard" element={<p>dashboard</p>} />
    </Routes>,
    "/complete-profile",
  )

const choose = (label: RegExp, option: string) => userEvent.selectOptions(screen.getByLabelText(label), option)

async function fillIn() {
  await userEvent.type(screen.getByLabelText(/Họ tên/), "Nguyễn Văn An")
  await userEvent.type(screen.getByLabelText(/Số điện thoại/), "0912345678")
  await choose(/Giới tính/, "Nam")
}

const save = () => userEvent.click(screen.getByRole("button", { name: "Hoàn tất hồ sơ" }))

describe("CompleteProfilePage", () => {
  it("sends only what was filled in and opens the dashboard", async () => {
    const api = fakeApi({ [COMPLETE]: { profileId: "profile-1" } })
    renderForm()
    await fillIn()

    await save()

    expect(await screen.findByText("dashboard")).toBeInTheDocument()
    expect(api.callsTo(COMPLETE)[0].body).toEqual({
      fullName: "Nguyễn Văn An",
      phone: "0912345678",
      gender: "Male",
    })
  })

  it("names the picture for the API, so that it can delete it later", async () => {
    URL.createObjectURL = () => "blob:preview"
    URL.revokeObjectURL = () => {}
    const api = fakeApi({
      [COMPLETE]: { profileId: "profile-1" }, "POST /images": { secureUrl: "https://cdn.test/an.png", publicId: "users/an", format: "png" },
    })
    const { container } = renderForm()
    await fillIn()
    await userEvent.upload(container.querySelector<HTMLInputElement>('input[type="file"]')!, new File(["x"], "an.png", { type: "image/png" }))
    await save()

    expect(await screen.findByText("dashboard")).toBeInTheDocument()
    expect(api.callsTo(COMPLETE)[0].body).toMatchObject({ avatarUrl: "https://cdn.test/an.png", avatarCloudinaryPublicId: "users/an" })
  })

  it("builds the address from ward and city, and forgets the ward of another city", async () => {
    const api = fakeApi({ [COMPLETE]: { profileId: "profile-1" } })
    renderForm()
    await fillIn()
    await choose(/Tỉnh/, "Thành phố Hà Nội")
    await choose(/Phường/, "Phường Ba Đình")
    await choose(/Tỉnh/, "Thành phố Hồ Chí Minh")

    await save()

    expect(await screen.findByText("dashboard")).toBeInTheDocument()
    expect(api.callsTo(COMPLETE)[0].body).toMatchObject({ address: "Thành phố Hồ Chí Minh" })
  })

  it("asks for what is missing", async () => {
    const api = fakeApi({ [COMPLETE]: null })
    renderForm()

    await save()

    expect(await screen.findByText("Họ tên không được để trống")).toBeInTheDocument()
    expect(screen.getByText("Giới tính phải là Nam, Nữ hoặc Khác")).toBeInTheDocument()
    expect(api.callsTo(COMPLETE)).toHaveLength(0)
  })

  it("says why it was refused", async () => {
    fakeApi({ [COMPLETE]: new Refusal(409, "Hồ sơ người dùng đã tồn tại.") })
    renderForm()
    await fillIn()

    await save()

    expect(await screen.findByText("Hồ sơ người dùng đã tồn tại.")).toBeInTheDocument()
  })
})
