import { AxiosError } from "axios"
import { describe, expect, it } from "vitest"

import { getErrorMessage, hasStatus, nullIfNotFound } from "@/lib/apiError"

const refusal = (status: number, data: object) =>
  new AxiosError(`Request failed with status code ${status}`, undefined, undefined, null, { status, data } as never)

describe("getErrorMessage", () => {
  it("prefers the reasons of the API", () => {
    expect(getErrorMessage(refusal(409, { errors: ["Khung giờ đã có người đặt."], message: null }), "…")).toBe("Khung giờ đã có người đặt.")
    expect(getErrorMessage(refusal(400, { errors: { name: ["Tên quá dài."] }, title: "Bad Request" }), "…")).toBe("Tên quá dài.")
    expect(getErrorMessage(refusal(400, { message: "Sai mã." }), "…")).toBe("Sai mã.")
  })

  it.each([
    ["a hidden error", refusal(500, { errors: ["An unexpected error occurred"] })],
    ["an empty answer", refusal(502, {})],
    ["a page of a proxy", refusal(502, "<html>" as never)],
    ["no answer at all", new AxiosError("Network Error", AxiosError.ERR_NETWORK)],
    ["something that is no error", "boom"],
  ])("falls back to the text of the screen for %s", (_, error) => {
    expect(getErrorMessage(error, "Không thể lưu.")).toBe("Không thể lưu.")
  })

  it("keeps the text of an error the web app threw itself", () => {
    expect(getErrorMessage(new Error("Thiếu thông tin đặt lịch."), "…")).toBe("Thiếu thông tin đặt lịch.")
  })
})

describe("nullIfNotFound", () => {
  it("turns only a 404 into null", async () => {
    await expect(nullIfNotFound(Promise.resolve(1))).resolves.toBe(1)
    await expect(nullIfNotFound(Promise.reject(refusal(404, {})))).resolves.toBeNull()
    await expect(nullIfNotFound(Promise.reject(refusal(403, {})))).rejects.toSatisfy((error) => hasStatus(error, 403))
  })
})
