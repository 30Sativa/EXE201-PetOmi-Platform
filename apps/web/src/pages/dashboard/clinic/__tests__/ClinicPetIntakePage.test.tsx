import { act, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import ClinicPetIntakePage from "@/pages/dashboard/clinic/ClinicPetIntakePage"
import { fakeApi, pending, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"
import type { ClinicPetSearchItemResponse, PetHealthOverviewResponse } from "@/types"

import { clinicOf } from "./clinicData"

const camera = vi.hoisted(() => ({
  open: undefined as undefined | ((controls: { stop: () => void }) => void),
  show: undefined as undefined | ((result: { getText: () => string }) => void),
}))

vi.mock("@zxing/browser", () => ({
  BrowserMultiFormatReader: class {
    decodeFromConstraints(_constraints: unknown, _video: unknown, onResult: typeof camera.show) {
      camera.show = onResult
      return new Promise((resolve) => {
        camera.open = resolve
      })
    }
  },
}))

const pet = (petId: string, petName: string): ClinicPetSearchItemResponse => ({
  petId, petName, publicPetCode: `PO-${petId}`, ownerUserId: "u1", species: "Dog", breed: null, gender: null, avatarUrl: null,
  ownerEmail: "chu@petomi.test", ownerFullName: "Chủ nuôi", ownerPhone: null, lastAppointmentDate: "2026-12-01", lastAppointmentStatus: "NoShow",
})

const overviewOf = (petId: string, name: string): PetHealthOverviewResponse => ({
  pet: { petId, name, publicPetCode: `PO-${petId}`, species: "Dog", breed: null, gender: "Male", dateOfBirth: null, ageText: null, avatarUrl: null },
  owner: null, healthProfile: null, alerts: [], medicalRecords: [], examinations: [], prescriptions: [], appointments: [],
  access: { source: "ClinicRelationship", scope: "ClinicVisit", expiresAt: null },
})

const answers = () => ({
  "GET /clinic/my-clinic": clinicOf("Assistant"),
  "GET /clinic/c1/pets/search": [pet("1", "Mochi"), pet("2", "Lu")],
  "GET /clinic/c1/pets/1/health-overview": overviewOf("1", "Mochi"),
  "GET /clinic/c1/pets/2/health-overview": overviewOf("2", "Lu"),
})

const openButtons = () => screen.findAllByRole("button", { name: "Mở tổng quan" })

describe("ClinicPetIntakePage", () => {
  afterEach(() => {
    camera.open = undefined
    camera.show = undefined
  })

  it("takes the previous pet off the screen as soon as the next one is asked for", async () => {
    fakeApi({ ...answers(), "GET /clinic/c1/pets/2/health-overview": pending().answer })
    renderPage(<ClinicPetIntakePage />, "/")
    await userEvent.click((await openButtons())[0])
    expect(await screen.findByRole("heading", { name: "Mochi" })).toBeInTheDocument()

    await userEvent.click((await openButtons())[1])
    expect(screen.queryByRole("heading", { name: "Mochi" })).not.toBeInTheDocument()
  })

  it("shows no overview of the previous pet when the next one may not be seen, and says why", async () => {
    fakeApi({ ...answers(), "GET /clinic/c1/pets/2/health-overview": new Refusal(403, "Hồ sơ cần mã chia sẻ.") })
    renderPage(<ClinicPetIntakePage />, "/")
    await userEvent.click((await openButtons())[0])
    await screen.findByRole("heading", { name: "Mochi" })
    await userEvent.click((await openButtons())[1])

    expect(await screen.findByText("Hồ sơ cần mã chia sẻ.")).toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: "Mochi" })).not.toBeInTheDocument()
  })

  it("names the last appointment in Vietnamese", async () => {
    fakeApi(answers())
    renderPage(<ClinicPetIntakePage />, "/")

    expect((await screen.findAllByText(/Lịch hẹn gần nhất: 01\/12\/2026 · Không đến/))[0]).toBeInTheDocument()
  })

  it("opens the pet of a link at once", async () => {
    const api = fakeApi({ ...answers(), "GET /clinic/c1/pets/search": [pet("1", "Mochi")] })
    renderPage(<ClinicPetIntakePage />, "/?petCode=po-1")

    expect(await screen.findByRole("heading", { name: "Mochi" })).toBeInTheDocument()
    expect(api.callsTo("GET /clinic/c1/pets/search")[0].params).toMatchObject({ search: "PO-1" })
  })

  it("turns the camera off when it starts after the scanner was closed", async () => {
    fakeApi(answers())
    renderPage(<ClinicPetIntakePage />, "/")
    await userEvent.click(await screen.findByRole("tab", { name: "Quét QR" }))
    await userEvent.click(screen.getByRole("button", { name: "Bật camera" }))
    await waitFor(() => expect(camera.open).toBeDefined())

    await userEvent.click(screen.getByRole("tab", { name: "Thú cưng đã biết" }))
    const stop = vi.fn()
    await act(async () => camera.open?.({ stop }))

    expect(stop).toHaveBeenCalled()
  })

  it("opens a share code again when it is scanned a second time", async () => {
    const api = fakeApi({
      ...answers(),
      "POST /clinic/c1/pet-health-shares/resolve": { petId: "1", publicPetCode: null, petName: "Mochi", scope: "ClinicVisit", expiresAt: "2026-12-31T00:00:00Z" },
    })
    renderPage(<ClinicPetIntakePage />, "/")
    await userEvent.click(await screen.findByRole("tab", { name: "Quét QR" }))

    for (const times of [1, 2]) {
      camera.show = undefined
      await userEvent.click(screen.getByRole("button", { name: "Bật camera" }))
      await waitFor(() => expect(camera.show).toBeDefined())
      await act(async () => camera.show?.({ getText: () => "https://petomi.test/x?shareCode=hlt-1" }))
      await waitFor(() => expect(api.callsTo("POST /clinic/c1/pet-health-shares/resolve")).toHaveLength(times))
      expect(await screen.findByRole("heading", { name: "Mochi" })).toBeInTheDocument()
    }
    expect(api.callsTo("GET /clinic/c1/pets/1/health-overview")[0].params).toEqual({ shareCode: "HLT-1" })
  })

  it("does not send somebody to register a clinic because a request failed", async () => {
    fakeApi({ "GET /clinic/my-clinic": new Refusal(500) })
    renderPage(<ClinicPetIntakePage />, "/")

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Đăng ký phòng khám")).not.toBeInTheDocument()
  })
})
