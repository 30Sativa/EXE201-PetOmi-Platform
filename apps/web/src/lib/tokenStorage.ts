const TOKEN_KEY = "petomi-access-token"
const REFRESH_TOKEN_KEY = "petomi-refresh-token"

export const tokenStorage = {
  getAccessToken: (): string | null => localStorage.getItem(TOKEN_KEY),

  setAccessToken: (token: string): void => localStorage.setItem(TOKEN_KEY, token),

  getRefreshToken: (): string | null => localStorage.getItem(REFRESH_TOKEN_KEY),

  setRefreshToken: (token: string): void => localStorage.setItem(REFRESH_TOKEN_KEY, token),

  clearTokens: (): void => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  },

  /** An access token lasts minutes, a refresh token days; either one is enough to go on. */
  hasSession: (): boolean => {
    const token = tokenStorage.getAccessToken()
    return tokenStorage.getRefreshToken() !== null || (token !== null && !isExpired(token))
  },
}

export function decodeJwt(token: string): Record<string, unknown> | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

/** Something that cannot be read counts as expired; a token without an end never expires. */
export function isExpired(token: string): boolean {
  const payload = decodeJwt(token)
  if (!payload) return true

  return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()
}

export function decodeAccessToken(): Record<string, unknown> | null {
  const token = tokenStorage.getAccessToken()
  return token ? decodeJwt(token) : null
}
