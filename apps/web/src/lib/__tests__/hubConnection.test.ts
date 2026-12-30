import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { openHubConnection } from "@/lib/hubConnection"
import { tokenStorage } from "@/lib/tokenStorage"
import { validJwt } from "@/test/jwt"

const connection = {
  start: vi.fn(),
  stop: vi.fn().mockResolvedValue(undefined),
  invoke: vi.fn().mockResolvedValue(undefined),
  on: vi.fn(),
  onreconnecting: vi.fn(),
  onreconnected: vi.fn(),
}
let accessTokenFactory: () => Promise<string>

vi.mock("@microsoft/signalr", () => ({
  LogLevel: { Warning: 3 },
  HubConnectionBuilder: class {
    withUrl(_: string, options: { accessTokenFactory: typeof accessTokenFactory }) {
      accessTokenFactory = options.accessTokenFactory
      return this
    }
    withAutomaticReconnect() {
      return this
    }
    configureLogging() {
      return this
    }
    build() {
      return connection
    }
  },
}))

describe("openHubConnection", () => {
  const onConnectionChange = vi.fn()
  const onReminder = vi.fn()
  const open = () =>
    openHubConnection({ hub: "notifications", userId: "u1", on: { ReceiveReminder: onReminder }, onConnectionChange })

  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    connection.start.mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
  })

  it("tries again until the first connection succeeds", async () => {
    connection.start.mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new Error("offline"))
    open()
    await vi.advanceTimersByTimeAsync(10_000)

    expect(connection.start).toHaveBeenCalledTimes(3)
    expect(connection.invoke).toHaveBeenCalledWith("JoinUserGroup", "u1")
    expect(onConnectionChange).toHaveBeenLastCalledWith(true)
  })

  it("stops trying once it is closed", async () => {
    connection.start.mockRejectedValue(new Error("offline"))
    const close = open()
    await vi.advanceTimersByTimeAsync(0)
    close()
    await vi.advanceTimersByTimeAsync(60_000)

    expect(connection.start).toHaveBeenCalledTimes(1)
    expect(connection.stop).toHaveBeenCalled()
  })

  it("asks for the token of the moment, not the one from the start", async () => {
    open()
    const token = validJwt({ jti: "after a renewal" })
    tokenStorage.setAccessToken(token)

    await expect(accessTokenFactory()).resolves.toBe(token)
  })

  it("reads times without a zone as UTC", () => {
    open()
    const receive = connection.on.mock.calls.find(([event]) => event === "ReceiveReminder")![1]
    receive({ title: "Tiêm phòng", remindAt: "2026-12-30T02:00:00" })

    expect(onReminder).toHaveBeenCalledWith({ title: "Tiêm phòng", remindAt: "2026-12-30T02:00:00Z" })
  })
})
