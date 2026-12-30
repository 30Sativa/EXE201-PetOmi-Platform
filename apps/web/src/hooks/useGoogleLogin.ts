import { useCallback, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"

import { useAuth } from "@/contexts/AuthContext"
import { API_BASE_URL } from "@/lib/apiConfig"
import { getPathAfterSignIn } from "@/lib/authRoles"
import { siteOrigins } from "@/lib/siteOrigins"
import type { LoginResponse } from "@/types"

const GOOGLE_AUTH_SUCCESS = "GOOGLE_AUTH_SUCCESS"

/** Signs in with the answer of the API and opens the page that comes first for this user. */
export function useSignIn() {
  const navigate = useNavigate()
  const { setAuthFromTokens } = useAuth()

  return useCallback(
    (result: LoginResponse) => {
      setAuthFromTokens(result.accessToken, result.refreshToken, {
        userId: result.userId,
        email: result.email,
        activeRole: result.activeRole,
        roles: result.roles,
      })
      navigate(getPathAfterSignIn(result), { replace: true })
    },
    [navigate, setAuthFromTokens],
  )
}

/** Opens Google's page in a window of its own, which reports back through `reportToOpener`. */
export function useGoogleLogin() {
  const signIn = useSignIn()
  const popupRef = useRef<Window | null>(null)

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!siteOrigins().includes(event.origin) || event.data?.type !== GOOGLE_AUTH_SUCCESS) return

      signIn(event.data)
      popupRef.current?.close()
    }

    window.addEventListener("message", handleMessage)
    return () => window.removeEventListener("message", handleMessage)
  }, [signIn])

  return useCallback(() => {
    const width = 500
    const height = 600
    const left = window.screenX + (window.outerWidth - width) / 2
    const top = window.screenY + (window.outerHeight - height) / 2

    popupRef.current = window.open(
      `${API_BASE_URL}/auth/google/login`,
      "google_login",
      `width=${width},height=${height},left=${left},top=${top},popup=yes`,
    )
  }, [])
}

/**
 * Returns false when no window waits for the result. Any site can open this one, so the tokens are addressed
 * to our own origins; the browser drops a message whose address does not match the receiver.
 */
export function reportToOpener(result: LoginResponse): boolean {
  if (!window.opener || window.opener.closed) return false

  for (const origin of siteOrigins()) {
    window.opener.postMessage({ type: GOOGLE_AUTH_SUCCESS, ...result }, origin)
  }
  return true
}
