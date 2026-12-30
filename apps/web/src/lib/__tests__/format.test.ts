import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  formatCompactCurrency,
  formatDate,
  formatDateTime,
  formatMinutes,
  formatPercent,
  formatPetAge,
  formatRelativeTime,
  toDateInputValue,
  toDateTimeInputValue,
} from "@/lib/format"

// The tests run in the time zone of Vietnam, see vitest.config.ts.
describe("dates", () => {
  it("shows a moment in local time", () => {
    expect(formatDateTime("2026-12-30T02:05:00Z")).toBe("09:05 30/12/2026")
    expect(formatDate("2026-12-30T20:00:00Z")).toBe("31/12/2026")
  })

  it("keeps the day of a date without a time", () => {
    expect(formatDate("2026-12-30")).toBe("30/12/2026")
  })

  it.each([null, undefined, "", "not a date"])("shows a dash for %s", (value) => {
    expect(formatDate(value)).toBe("-")
    expect(formatDateTime(value)).toBe("-")
  })

  it("fills in date fields in local time", () => {
    const earlyMorning = new Date("2026-12-29T18:30:00Z")
    expect(toDateInputValue(earlyMorning)).toBe("2026-12-30")
    expect(toDateTimeInputValue(earlyMorning)).toBe("2026-12-30T01:30")
  })
})

describe("times that depend on today", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-12-30T10:00:00Z"))
  })
  afterEach(() => vi.useRealTimers())

  it.each([
    ["2026-12-30T09:59:40Z", "Vừa xong"],
    ["2026-12-30T09:15:00Z", "45 phút trước"],
    ["2026-12-30T04:00:00Z", "6 giờ trước"],
    ["2026-12-27T10:00:00Z", "3 ngày trước"],
    ["2026-12-01T10:00:00Z", "01/12/2026"],
  ])("%s is %s", (value, text) => expect(formatRelativeTime(value)).toBe(text))

  it.each([
    ["2026-12-20", "< 1 tháng"],
    ["2026-05-31", "6 tháng"],
    ["2024-12-31", "1 tuổi"],
    ["2024-12-30", "2 tuổi"],
    [null, null],
    ["2027-01-05", null],
  ])("a pet born %s is %s", (birthday, age) => expect(formatPetAge(birthday)).toBe(age))
})

describe("numbers", () => {
  it.each([
    [2_500_000_000, "2,5 tỷ"],
    [12_300_000, "12 triệu"],
    [150_000, "150 nghìn"],
    [undefined, "0\u00a0₫"],
  ])("%s is %s", (value, text) => expect(formatCompactCurrency(value)).toBe(text))

  it("rounds percentages and minutes", () => {
    expect(formatPercent(12.34)).toBe("12,3%")
    expect(formatPercent(6.314, 2)).toBe("6,31%")
    expect(formatMinutes(4.25)).toBe("4,3 phút")
    expect(formatMinutes(125)).toBe("2 giờ 5 phút")
  })
})
