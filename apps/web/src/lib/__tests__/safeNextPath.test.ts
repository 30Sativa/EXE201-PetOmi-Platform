import { describe, expect, it } from "vitest"

import { safeNextPath } from "@/lib/safeNextPath"

describe("safeNextPath", () => {
  it("accepts paths of this app", () => {
    expect(safeNextPath("/dashboard/owner?tab=1", "/home")).toBe("/dashboard/owner?tab=1")
  })

  it.each([null, "", "https://evil.test", "//evil.test", "/\\evil.test", "javascript:alert(1)", "dashboard"])(
    "ignores %s",
    (next) => expect(safeNextPath(next, "/home")).toBe("/home"),
  )
})
