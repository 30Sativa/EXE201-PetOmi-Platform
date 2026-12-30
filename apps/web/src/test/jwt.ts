/** An unsigned token; the web app only reads the payload. */
export function jwt(payload: Record<string, unknown>): string {
  const encode = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")

  return `${encode({ alg: "none" })}.${encode(payload)}.signature`
}

const nowInSeconds = () => Math.floor(Date.now() / 1000)

export const validJwt = (payload: Record<string, unknown> = {}) =>
  jwt({ exp: nowInSeconds() + 900, ...payload })

export const expiredJwt = (payload: Record<string, unknown> = {}) =>
  jwt({ exp: nowInSeconds() - 60, ...payload })
