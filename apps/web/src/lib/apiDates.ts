const DATE_TIME_WITHOUT_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/

/**
 * The API stores and sends UTC, but times that come from its database carry no zone, and `new Date` would
 * read those as local time: seven hours early in Vietnam. Everything received from the API passes through
 * here, so the rest of the app can use `new Date` safely. Dates without a time stay as they are.
 */
export function withUtcTimes<T>(value: T): T {
  if (typeof value === "string") {
    return (DATE_TIME_WITHOUT_ZONE.test(value) ? `${value}Z` : value) as T
  }

  if (Array.isArray(value)) {
    return value.map(withUtcTimes) as T
  }

  if (value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withUtcTimes(item)])) as T
  }

  return value
}
