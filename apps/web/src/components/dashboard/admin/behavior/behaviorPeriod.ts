import { toDateInputValue } from "@/lib/format"

/** Two days as `<input type="date">` has them; both count. */
export interface BehaviorPeriod {
  fromDate: string
  toDate: string
}

export function lastDays(count: number): BehaviorPeriod {
  const first = new Date()
  first.setDate(first.getDate() - (count - 1))
  return { fromDate: toDateInputValue(first), toDate: toDateInputValue(new Date()) }
}

export const getPresets = () => [
  { label: "7 ngày", period: lastDays(7) },
  { label: "30 ngày", period: lastDays(30) },
  { label: "90 ngày", period: lastDays(90) },
  { label: "Tháng 7/2026", period: { fromDate: "2026-07-01", toDate: "2026-07-31" } },
]

export const isSamePeriod = (left: BehaviorPeriod, right: BehaviorPeriod) =>
  left.fromDate === right.fromDate && left.toDate === right.toDate
