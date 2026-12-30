import { useMutation, useQuery } from "@tanstack/react-query"

import { useAuth } from "@/contexts/AuthContext"
import { queryKeys } from "@/lib/queryKeys"
import { getMeApi, verifyEmailApi } from "@/services/auth.service"
import { getProfileApi } from "@/services/profile.service"

export function useVerifyEmail() {
  const { setAuthFromTokens } = useAuth()

  return useMutation({
    mutationFn: verifyEmailApi,
    onSuccess: ({ accessToken, refreshToken, email, activeRole, roles }) => {
      if (accessToken && refreshToken) setAuthFromTokens(accessToken, refreshToken, { email, activeRole, roles })
    },
  })
}

export function useProfile() {
  return useQuery({ queryKey: queryKeys.profile, queryFn: getProfileApi })
}

export function useMe(enabled = true) {
  return useQuery({ queryKey: queryKeys.me, queryFn: getMeApi, enabled, retry: false })
}

/** The access token names only the role the user is working in, not the other ones they have. */
export function useRoles(): string[] {
  const { user } = useAuth()
  const { data } = useMe(user !== null)

  return data?.roles ?? user?.roles ?? []
}
