import { fireEvent, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import OwnerPetsPage from "@/pages/dashboard/owner/OwnerPetsPage"
import { fakeApi, Refusal } from "@/test/fakeApi"

import { kindOfToast, luna, mochi, mochisHealth } from "./ownerData"
import { renderOwnerPage } from "./renderOwnerPage"

const NAME = /Tên thú cưng/

async function addPet(name: string) {
  await userEvent.click((await screen.findAllByRole("button", { name: "Thêm thú cưng" }))[0])
  await userEvent.type(screen.getByLabelText(NAME), name)
  fireEvent.submit(screen.getByLabelText(NAME).closest("form")!)
}

describe("OwnerPetsPage", () => {
  it("closes the form and shows the new pet after saving", async () => {
    const api = fakeApi({ "GET /pets": [mochi], "POST /pets": luna })
    renderOwnerPage(<OwnerPetsPage />)
    await screen.findByText("Mochi")

    api.answers["GET /pets"] = [mochi, luna]
    await addPet("Luna")

    expect(await kindOfToast("Thêm thú cưng thành công!")).toBe("success")
    await waitFor(() => expect(screen.queryByLabelText(NAME)).not.toBeInTheDocument())
    expect(await screen.findByText("Luna")).toBeInTheDocument()
    expect(api.callsTo("POST /pets")[0].body).toMatchObject({ name: "Luna", species: "Dog" })
  })

  it("says why a pet was refused and keeps what was typed", async () => {
    fakeApi({ "GET /pets": [mochi], "POST /pets": new Refusal(400, "Giống không được vượt quá 100 ký tự.") })
    renderOwnerPage(<OwnerPetsPage />)

    await addPet("Luna")

    expect(await kindOfToast("Giống không được vượt quá 100 ký tự.")).toBe("error")
    expect(screen.getByLabelText(NAME)).toHaveValue("Luna")
  })

  it("opens the form of ?add=1 once", async () => {
    fakeApi({ "GET /pets": [mochi] })
    renderOwnerPage(<OwnerPetsPage />, { route: "/dashboard/owner/pets?add=1" })

    expect(await screen.findByLabelText(NAME)).toHaveValue("")
    await userEvent.click(screen.getByRole("button", { name: "Hủy" }))
    await waitFor(() => expect(screen.queryByLabelText(NAME)).not.toBeInTheDocument())
  })

  it("starts editing with the colour and the neutering of the health profile", async () => {
    const api = fakeApi({
      "GET /pets": [mochi],
      "GET /pets/mochi/health-profile": mochisHealth,
      "PUT /pets/mochi": mochi,
    })
    renderOwnerPage(<OwnerPetsPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Sửa Mochi" }))
    await waitFor(() => expect(screen.getByLabelText(/Màu lông/)).toHaveValue("Vàng cỏ"))
    fireEvent.submit(screen.getByLabelText(NAME).closest("form")!)

    expect(await kindOfToast("Cập nhật thú cưng thành công!")).toBe("success")
    expect(api.callsTo("PUT /pets/mochi")[0].body).toMatchObject({ color: "Vàng cỏ", isNeutered: "Yes", breed: "Corgi" })
  })

  it("edits a pet that has no health profile yet", async () => {
    fakeApi({ "GET /pets": [mochi], "GET /pets/mochi/health-profile": new Refusal(404) })
    renderOwnerPage(<OwnerPetsPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Sửa Mochi" }))

    await waitFor(() => expect(screen.getByLabelText(NAME)).toHaveValue("Mochi"))
  })

  it("says why a pet could not be deleted", async () => {
    fakeApi({ "GET /pets": [mochi], "DELETE /pets/mochi": new Refusal(403, "Bạn không có quyền xóa thú cưng này.") })
    renderOwnerPage(<OwnerPetsPage />)

    await userEvent.click(await screen.findByRole("button", { name: "Xóa Mochi" }))
    await userEvent.click(screen.getByRole("button", { name: "Xóa" }))

    expect(await kindOfToast("Bạn không có quyền xóa thú cưng này.")).toBe("error")
  })

  it("offers to delete only the owner's own pets", async () => {
    fakeApi({ "GET /pets": [mochi, { ...luna, ownerUserId: "u2" }] })
    renderOwnerPage(<OwnerPetsPage />)

    expect(await screen.findByRole("button", { name: "Xóa Mochi" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Sửa Luna" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Xóa Luna" })).not.toBeInTheDocument()
  })

  it("offers to load the list again when that failed", async () => {
    const api = fakeApi({ "GET /pets": new Refusal(500) })
    renderOwnerPage(<OwnerPetsPage />)

    const retry = await screen.findByRole("button", { name: "Thử lại" })
    api.answers["GET /pets"] = [mochi]
    await userEvent.click(retry)

    expect(await screen.findByText("Mochi")).toBeInTheDocument()
  })
})
