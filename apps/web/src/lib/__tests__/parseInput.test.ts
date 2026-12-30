import { describe, expect, it } from "vitest"

import { parseDecimal, parseWholeNumber } from "@/lib/parseInput"

describe("parseWholeNumber", () => {
  it.each([
    ["200000", 200_000],
    ["200.000", 200_000],
    ["50,000", 50_000],
    ["1.500.000 đ", 1_500_000],
    ["1 500 000", 1_500_000],
    ["0", 0],
    ["", null],
    ["abc", null],
    ["-5", null],
    ["12.5", null],
    ["1.50.000", null],
  ])("reads %s as %s", (input, value) => expect(parseWholeNumber(input)).toBe(value))
})

describe("parseDecimal", () => {
  it.each([
    ["4,5", 4.5],
    ["4.5", 4.5],
    [" 12 ", 12],
    ["38,25", 38.25],
    ["", null],
    ["4,5,6", null],
    ["-1", null],
    ["4kg", null],
  ])("reads %s as %s", (input, value) => expect(parseDecimal(input)).toBe(value))
})
