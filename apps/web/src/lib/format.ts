/** How values look on every screen. Pages do not format dates or numbers themselves. */

const EMPTY = "-"

type DateValue = string | null | undefined

const DATE: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric" }
const DATE_TIME: Intl.DateTimeFormatOptions = { ...DATE, hour: "2-digit", minute: "2-digit" }

/** A date without a time is a day on the calendar, not midnight in London. */
export function parseDate(value: DateValue): Date | null {
  if (!value) return null

  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime()) ? null : date
}

export const formatDate = (value: DateValue, options = DATE) =>
  parseDate(value)?.toLocaleDateString("vi-VN", options) ?? EMPTY

export const formatDateTime = (value: DateValue, options = DATE_TIME) =>
  parseDate(value)?.toLocaleString("vi-VN", options) ?? EMPTY

/** A time of day of the API, "09:30:00". */
export const formatTime = (value: DateValue) => value?.slice(0, 5) || EMPTY

export function formatRelativeTime(value: DateValue): string {
  const date = parseDate(value)
  if (!date) return EMPTY

  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000)
  if (minutes < 1) return "Vừa xong"
  if (minutes < 60) return `${minutes} phút trước`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} giờ trước`
  if (minutes < 7 * 24 * 60) return `${Math.floor(minutes / (24 * 60))} ngày trước`
  return formatDate(value)
}

function monthsSince(date: Date): number {
  const today = new Date()
  const months = (today.getFullYear() - date.getFullYear()) * 12 + today.getMonth() - date.getMonth()
  return today.getDate() < date.getDate() ? months - 1 : months
}

export function formatPetAge(dateOfBirth: DateValue): string | null {
  const birthday = parseDate(dateOfBirth)
  if (!birthday || birthday.getTime() > Date.now()) return null

  const months = monthsSince(birthday)
  if (months < 1) return "< 1 tháng"
  return months < 12 ? `${months} tháng` : `${Math.floor(months / 12)} tuổi`
}

export const formatCurrency = (value?: number | null) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value ?? 0)

export function formatCompactCurrency(value?: number | null): string {
  const amount = value ?? 0
  const compact = (unit: number, name: string) => {
    const count = amount / unit
    return `${count.toLocaleString("vi-VN", { maximumFractionDigits: Math.abs(count) >= 10 ? 0 : 1 })} ${name}`
  }

  if (Math.abs(amount) >= 1_000_000_000) return compact(1_000_000_000, "tỷ")
  if (Math.abs(amount) >= 1_000_000) return compact(1_000_000, "triệu")
  if (Math.abs(amount) >= 100_000) return compact(1_000, "nghìn")
  return formatCurrency(amount)
}

export const formatNumber = (value?: number | null) => (value ?? 0).toLocaleString("vi-VN")

/** For values that are percentages already: 12.3 is 12,3%. */
export const formatPercent = (value?: number | null, maximumFractionDigits = 1) =>
  `${(value ?? 0).toLocaleString("vi-VN", { maximumFractionDigits })}%`

export function formatMinutes(value?: number | null): string {
  const minutes = value ?? 0
  if (minutes < 60) return `${minutes.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} phút`

  const total = Math.round(minutes)
  const rest = total % 60
  return `${Math.floor(total / 60)} giờ${rest ? ` ${rest} phút` : ""}`
}

export const formatShortId = (value?: string | null) => value?.slice(0, 8) || EMPTY

export const maskEmail = (value?: string | null) => {
  if (!value) return EMPTY

  const separatorIndex = value.lastIndexOf("@")
  if (separatorIndex <= 0 || separatorIndex === value.length - 1) return value

  const localPart = value.slice(0, separatorIndex)
  const domain = value.slice(separatorIndex + 1)

  return `${localPart.slice(0, 5)}*****@${domain}`
}

const localIso = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString()

/** For `<input type="date">`: the day here, which until 7 a.m. is not the day in UTC. */
export const toDateInputValue = (date: Date) => localIso(date).slice(0, 10)

export const todayDateInput = () => toDateInputValue(new Date())

/** For `<input type="datetime-local">`; `new Date(value).toISOString()` turns its value back into UTC. */
export const toDateTimeInputValue = (date: Date) => localIso(date).slice(0, 16)
