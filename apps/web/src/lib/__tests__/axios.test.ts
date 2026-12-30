import axios, { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { api, publicApi } from "@/lib/axios"
import { AUTH_EVENTS } from "@/lib/session"
import { tokenStorage } from "@/lib/tokenStorage"
import { loginApi } from "@/services/auth.service"
import { expiredJwt, validJwt } from "@/test/jwt"

/** Answers like the API does: a refresh token works once, and every other call needs a valid access token. */
class FakeApi {
  refreshCount = 0
  refreshStatus: number | "offline" = 200
  liveRefreshToken = "refresh-1"
  liveAccessToken = ""

  adapter: AxiosAdapter = async (config) => {
    await Promise.resolve()

    if (config.url?.endsWith("/auth/refresh-token")) return this.refresh(config)
    if (config.url?.endsWith("/auth/login")) return answer(config, 401, { errors: ["Email chưa được đăng ký."] })
    if (config.headers.Authorization !== `Bearer ${this.liveAccessToken}`) return answer(config, 401, {})
    return answer(config, 200, { data: { url: config.url, createdAt: "2026-12-30T02:00:00", note: "2026-12-30" } })
  }

  private refresh(config: InternalAxiosRequestConfig) {
    this.refreshCount++
    if (this.refreshStatus === "offline") throw new AxiosError("Network Error", AxiosError.ERR_NETWORK, config)
    if (this.refreshStatus !== 200) return answer(config, this.refreshStatus, {})
    if (JSON.parse(config.data).refreshToken !== this.liveRefreshToken) return answer(config, 401, {})

    this.liveRefreshToken = `refresh-${this.refreshCount + 1}`
    this.liveAccessToken = validJwt({ jti: this.refreshCount })
    return answer(config, 200, {
      data: { accessToken: this.liveAccessToken, refreshToken: this.liveRefreshToken, activeRole: "Owner", roles: ["Owner"] },
    })
  }
}

function answer(config: InternalAxiosRequestConfig, status: number, data: object) {
  const response = { data, status, statusText: "", headers: {}, config }
  if (status >= 400) throw new AxiosError(`Request failed with status code ${status}`, undefined, config, null, response)
  return response
}

describe("api", () => {
  let server: FakeApi
  const signedOut = vi.fn()

  beforeEach(() => {
    server = new FakeApi()
    for (const client of [api, publicApi, axios]) client.defaults.adapter = server.adapter
    tokenStorage.setAccessToken(expiredJwt())
    tokenStorage.setRefreshToken("refresh-1")
    signedOut.mockClear()
    window.addEventListener(AUTH_EVENTS.LOGOUT, signedOut)
  })

  afterEach(() => {
    window.removeEventListener(AUTH_EVENTS.LOGOUT, signedOut)
    localStorage.clear()
  })

  it("renews the session once for requests that are refused together", async () => {
    const responses = await Promise.all(["/pets", "/reminders", "/auth/me"].map((url) => api.get(url)))

    expect(responses.map((response) => response.status)).toEqual([200, 200, 200])
    expect(server.refreshCount).toBe(1)
    expect(tokenStorage.getRefreshToken()).toBe("refresh-2")
    expect(signedOut).not.toHaveBeenCalled()
  })

  it("uses the session another tab renewed in the meantime", async () => {
    const request = api.get("/pets")
    server.liveAccessToken = validJwt()
    server.liveRefreshToken = "refresh-of-other-tab"
    await Promise.resolve()
    tokenStorage.setAccessToken(server.liveAccessToken)
    tokenStorage.setRefreshToken(server.liveRefreshToken)

    expect((await request).status).toBe(200)
    expect(server.refreshCount).toBe(0)
  })

  it("signs out when the refresh token is refused", async () => {
    server.refreshStatus = 401

    await expect(api.get("/pets")).rejects.toMatchObject({ response: { status: 401 } })

    expect(tokenStorage.getAccessToken()).toBeNull()
    expect(tokenStorage.getRefreshToken()).toBeNull()
    expect(signedOut).toHaveBeenCalledTimes(1)
  })

  it.each(["offline", 429, 503] as const)("keeps the session when it cannot be renewed right now (%s)", async (status) => {
    server.refreshStatus = status

    await expect(api.get("/pets")).rejects.toBeInstanceOf(AxiosError)

    expect(tokenStorage.getRefreshToken()).toBe("refresh-1")
    expect(signedOut).not.toHaveBeenCalled()
  })

  it("leaves a refused sign-in to the form", async () => {
    await expect(loginApi({ email: "a@b.vn", password: "x" } as never)).rejects.toMatchObject({
      response: { status: 401, data: { errors: ["Email chưa được đăng ký."] } },
    })

    expect(server.refreshCount).toBe(0)
    expect(signedOut).not.toHaveBeenCalled()
  })

  it("reads times without a zone as UTC and leaves dates alone", async () => {
    const { data } = await api.get("/pets")

    expect(data.data.createdAt).toBe("2026-12-30T02:00:00Z")
    expect(data.data.note).toBe("2026-12-30")
  })
})
