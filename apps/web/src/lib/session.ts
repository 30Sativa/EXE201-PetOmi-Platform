import axios from "axios"

import { API_BASE_URL } from "./apiConfig"
import { isExpired, tokenStorage } from "./tokenStorage"

export const AUTH_EVENTS = {
  TOKEN_REFRESHED: "auth:tokenRefreshed",
  LOGOUT: "auth:logout",
} as const

export interface TokenRefreshedDetail {
  activeRole?: string
  roles?: string[]
}

let renewal: Promise<string> | null = null

/**
 * Returns an access token that is newer than `refusedToken`.
 *
 * A refresh token works only once, and the API treats a second use as theft. So requests that are refused
 * together share one renewal, and tabs take turns: whoever comes second finds the new token in the storage.
 */
export function renewSession(refusedToken: string | null): Promise<string> {
  renewal ??= takingTurns(() => renew(refusedToken)).finally(() => {
    renewal = null
  })

  return renewal
}

/** For connections that outlive an access token. */
export async function getValidAccessToken(): Promise<string> {
  const token = tokenStorage.getAccessToken()
  return token && !isExpired(token) ? token : renewSession(token)
}

function takingTurns<T>(action: () => Promise<T>): Promise<T> {
  // Missing in tests and in browsers when the page is not served over HTTPS.
  return navigator.locks ? navigator.locks.request("petomi-session", action) : action()
}

async function renew(refusedToken: string | null): Promise<string> {
  const storedToken = tokenStorage.getAccessToken()
  if (storedToken && storedToken !== refusedToken && !isExpired(storedToken)) {
    return storedToken
  }

  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) {
    endSession()
    throw new Error("Phiên đăng nhập đã hết hạn.")
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, { refreshToken })
    const session = response.data.data

    tokenStorage.setAccessToken(session.accessToken)
    tokenStorage.setRefreshToken(session.refreshToken)
    window.dispatchEvent(
      new CustomEvent<TokenRefreshedDetail>(AUTH_EVENTS.TOKEN_REFRESHED, {
        detail: { activeRole: session.activeRole, roles: session.roles },
      }),
    )

    return session.accessToken
  } catch (error) {
    if (isRefused(error)) endSession()
    throw error
  }
}

/** Being offline, a busy server or too many requests say nothing about the session. */
function isRefused(error: unknown) {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined
  return status !== undefined && status >= 400 && status < 500 && status !== 408 && status !== 429
}

function endSession() {
  tokenStorage.clearTokens()
  window.dispatchEvent(new CustomEvent(AUTH_EVENTS.LOGOUT))
}
