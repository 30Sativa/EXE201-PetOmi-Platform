import { afterEach, describe, expect, it, vi } from "vitest"

import { canStillChange, isUpcoming, startOf } from "@/lib/appointments"

const appointment = { appointmentDate: "2026-12-30", startTime: "15:00:00", status: "Confirmed" }
const at = (time: string) => new Date(`2026-12-30T${time}`)

describe("appointments", () => {
  afterEach(() => vi.unstubAllEnvs())

  it.each(["Asia/Ho_Chi_Minh", "Europe/Paris"])("start by the clock of the clinic, seen from %s", (timeZone) => {
    vi.stubEnv("TZ", timeZone)
    const start = new Date("2026-12-30T08:00:00Z")

    expect(startOf(appointment)).toEqual(start)
    expect(startOf({ ...appointment, appointmentDate: "2026-12-30T00:00:00Z" })).toEqual(start)
  })

  it("are upcoming and can be changed until they start", () => {
    expect(isUpcoming(appointment, at("14:59:00"))).toBe(true)
    expect(canStillChange(appointment, at("14:59:00"))).toBe(true)
    expect(canStillChange(appointment, at("15:00:00"))).toBe(false)
  })

  it.each(["Cancelled", "Rejected", "Completed", "NoShow", "Expired"])("are over when %s", (status) => {
    expect(isUpcoming({ ...appointment, status }, at("08:00:00"))).toBe(false)
    expect(canStillChange({ ...appointment, status }, at("08:00:00"))).toBe(false)
  })

  it("cannot be changed by the owner once checked in", () => {
    expect(isUpcoming({ ...appointment, status: "CheckedIn" }, at("14:00:00"))).toBe(true)
    expect(canStillChange({ ...appointment, status: "CheckedIn" }, at("14:00:00"))).toBe(false)
  })
})
