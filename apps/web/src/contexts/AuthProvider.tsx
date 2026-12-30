import { useQueryClient } from "@tanstack/react-query"
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"

import { AuthContext } from "@/contexts/AuthContext"
import { AUTH_EVENTS, getValidAccessToken, type TokenRefreshedDetail } from "@/lib/session"
import { decodeAccessToken, tokenStorage } from "@/lib/tokenStorage"
import { logoutApi } from "@/services/auth.service"
import type { AuthSessionMetadata, User } from "@/types"

const NAME_IDENTIFIER_CLAIM = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
const EMAIL_CLAIM = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"

function readUser(metadata: AuthSessionMetadata = {}): User {
  const claims = decodeAccessToken()
  const claim = (name: string) => {
    const value = claims?.[name]
    return typeof value === "string" ? value : ""
  }
  const activeRole = metadata.activeRole ?? claim("activeRole")

  return {
    id: metadata.userId ?? claim(NAME_IDENTIFIER_CLAIM),
    email: metadata.email ?? claim(EMAIL_CLAIM),
    role: activeRole,
    activeRole,
    roles: metadata.roles?.length ? metadata.roles : activeRole ? [activeRole] : [],
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(() => (tokenStorage.hasSession() ? readUser() : null))

  const forgetUser = useCallback(() => {
    queryClient.clear()
    setUser(null)
  }, [queryClient])

  useEffect(() => {
    const handleRefresh = (event: Event) => {
      const { activeRole, roles } = (event as CustomEvent<TokenRefreshedDetail>).detail
      setUser((current) => (current ? readUser({ activeRole, roles }) : null))
    }

    window.addEventListener(AUTH_EVENTS.TOKEN_REFRESHED, handleRefresh)
    window.addEventListener(AUTH_EVENTS.LOGOUT, forgetUser)

    return () => {
      window.removeEventListener(AUTH_EVENTS.TOKEN_REFRESHED, handleRefresh)
      window.removeEventListener(AUTH_EVENTS.LOGOUT, forgetUser)
    }
  }, [forgetUser])

  const setAuthFromTokens = useCallback(
    (accessToken: string, refreshToken: string, metadata?: AuthSessionMetadata) => {
      queryClient.clear()
      tokenStorage.setAccessToken(accessToken)
      tokenStorage.setRefreshToken(refreshToken)
      setUser(readUser(metadata))
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    try {
      // Renewing the session replaces the refresh token, so that has to happen before it is sent.
      await getValidAccessToken()
      const refreshToken = tokenStorage.getRefreshToken()
      if (refreshToken) await logoutApi(refreshToken)
    } catch {
      // The user leaves in any case; the session then ends when its refresh token expires.
    } finally {
      tokenStorage.clearTokens()
      forgetUser()
    }
  }, [forgetUser])

  const value = useMemo(
    () => ({ user, isAuthenticated: user !== null, setAuthFromTokens, logout }),
    [user, setAuthFromTokens, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
