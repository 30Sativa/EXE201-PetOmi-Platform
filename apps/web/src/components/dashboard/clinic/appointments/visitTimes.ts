import { toDateInputValue } from "@/lib/format"

const clockTime = (date: Date) => date.toTimeString().slice(0, 5)

/** The next half hour, for somebody who stands at the counter. It ends with the day, because an appointment does too. */
export function nextHalfHour(now = new Date()) {
  const startTime = clockTime(now)
  const end = new Date(now.getTime() + 30 * 60_000)
  const lastMinute = startTime === "23:59" ? "23:59:59" : "23:59"

  return {
    appointmentDate: toDateInputValue(now),
    startTime,
    endTime: end.getDate() === now.getDate() ? clockTime(end) : lastMinute,
  }
}
