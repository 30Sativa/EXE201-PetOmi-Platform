interface FailureBody {
  errors?: string[] | Record<string, string[]> | null
  message?: string | null
}

/** What the API says when it hides the details of an unexpected error. */
const HIDDEN_ERROR = "an unexpected error occurred"

const responseOf = (error: unknown) =>
  typeof error === "object" && error !== null && "response" in error
    ? (error as { response?: { status?: number; data?: FailureBody } }).response
    : undefined

/** The reason the API gave, or `fallback` when there is none that would help the user. */
export function getErrorMessage(error: unknown, fallback = "Đã xảy ra lỗi. Vui lòng thử lại."): string {
  // An error of axios without a reason says "Request failed with status code 500", in English.
  if (typeof error === "object" && error !== null && ("response" in error || "isAxiosError" in error)) {
    const body = responseOf(error)?.data
    const errors = Array.isArray(body?.errors) ? body.errors : Object.values(body?.errors ?? {}).flat()
    const reason = [...errors, body?.message].find((text) => typeof text === "string" && text.trim())?.trim()

    return reason && reason.toLowerCase() !== HIDDEN_ERROR ? reason : fallback
  }

  return error instanceof Error && error.message ? error.message : fallback
}

export const hasStatus = (error: unknown, ...statuses: number[]) => statuses.includes(responseOf(error)?.status ?? 0)

/** Turns "there is none" into null, for things that need not exist yet. */
export async function nullIfNotFound<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request
  } catch (error) {
    if (hasStatus(error, 404)) return null
    throw error
  }
}

/**
 * True when the request was fine for what the user saw, but somebody else was faster: the time is taken, the
 * invoice is paid, the stock is gone. Trying again is pointless; the screen has to be refreshed first.
 */
export const isOutdated = (error: unknown) => hasStatus(error, 400, 404, 409)
