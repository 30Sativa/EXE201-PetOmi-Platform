import { fireEvent, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import OwnerPetSharingPage from "@/pages/dashboard/owner/OwnerPetSharingPage"
import { fakeApi, Refusal } from "@/test/fakeApi"

import { kindOfToast, luna, mochi } from "./ownerData"
import { renderOwnerPage } from "./renderOwnerPage"

const access = (changes = {}) => ({
  petUserAccessId: "x1", petId: "mochi", userId: "u2", accessRole: "Viewer", grantedByUserId: "u1",
  expiresAt: null, isExpired: false, createdAt: "2025-12-01T00:00:00Z", ...changes,
})

describe("OwnerPetSharingPage", () => {
  afterEach(() => vi.useRealTimers())

  it("counts the people before a pet is opened", async () => {
    fakeApi({ "GET /pets": [mochi], "GET /pets/mochi/access": [access(), access({ petUserAccessId: "x2", userId: "u3" })] })
    renderOwnerPage(<OwnerPetSharingPage />)

    expect(await screen.findByText("2 người được chia sẻ")).toBeInTheDocument()
  })

  it("offers only the pets that belong to the owner", async () => {
    // The API refuses the list of people to everybody but the owner of the pet.
    fakeApi({ "GET /pets": [{ ...luna, ownerUserId: "somebody-else" }, mochi], "GET /pets/mochi/access": [] })
    renderOwnerPage(<OwnerPetSharingPage />)

    expect(await screen.findByText("Mochi")).toBeInTheDocument()
    expect(screen.queryByText("Luna")).not.toBeInTheDocument()
  })

  it("revokes an expired access", async () => {
    const api = fakeApi({
      "GET /pets": [mochi],
      "GET /pets/mochi/access": [access({ isExpired: true, expiresAt: "2026-01-01T00:00:00Z" })],
      "DELETE /pets/mochi/access/x1": null,
    })
    renderOwnerPage(<OwnerPetSharingPage />)
    await userEvent.click(await screen.findByRole("button", { name: /Mochi/ }))
    await userEvent.click(await screen.findByRole("button", { name: "Thu hồi" }))
    await userEvent.click(screen.getAllByRole("button", { name: "Thu hồi" }).at(-1)!)

    await waitFor(() => expect(api.callsTo("DELETE /pets/mochi/access/x1")).toHaveLength(1))
  })

  it("does not call a list empty that could not be loaded", async () => {
    fakeApi({ "GET /pets": [mochi], "GET /pets/mochi/access": new Refusal(500) })
    renderOwnerPage(<OwnerPetSharingPage />)
    await userEvent.click(await screen.findByRole("button", { name: /Mochi/ }))

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText(/Chưa có ai/)).not.toBeInTheDocument()
  })

  it("shares until the end of the chosen day, and says why an invitation is refused", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-10T23:30:00Z") })
    const api = fakeApi({
      "GET /pets": [mochi],
      "GET /pets/mochi/access": [],
      "POST /pets/mochi/access": new Refusal(404, "Người dùng được cấp quyền không tồn tại."),
    })
    renderOwnerPage(<OwnerPetSharingPage />)
    await screen.findByText("0 người được chia sẻ")
    await userEvent.click(screen.getByRole("button", { name: "Mời" }))

    const dialog = screen.getByRole("dialog")
    await userEvent.type(within(dialog).getByLabelText(/Email/), "lan@petomi.test")
    const lastDay = within(dialog).getByLabelText(/Ngày hết hạn/)
    expect(lastDay).toHaveAttribute("min", "2026-06-11")
    fireEvent.change(lastDay, { target: { value: "2026-06-11" } })
    await userEvent.click(within(dialog).getByRole("button", { name: "Mời chia sẻ" }))

    expect(await kindOfToast("Người dùng được cấp quyền không tồn tại.")).toBe("error")
    expect(api.callsTo("POST /pets/mochi/access")[0].body).toMatchObject({
      userEmail: "lan@petomi.test",
      expiresAt: "2026-06-11T16:59:59.000Z",
    })
    expect(within(dialog).getByLabelText(/Email/)).toHaveValue("lan@petomi.test")
  })
})
