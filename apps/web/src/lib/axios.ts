import axios, { type AxiosResponse } from "axios"

import { API_BASE_URL } from "./apiConfig"
import { withUtcTimes } from "./apiDates"
import { renewSession } from "./session"
import { tokenStorage } from "./tokenStorage"

declare module "axios" {
  interface InternalAxiosRequestConfig {
    isRetry?: boolean
  }
}

/** For signing in and for account links from an email: a refusal is an answer to the user, not an expired session. */
export const publicApi = axios.create({ baseURL: API_BASE_URL, withCredentials: true })

export const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true })

function readUtcTimes(response: AxiosResponse) {
  response.data = withUtcTimes(response.data)
  return response
}

publicApi.interceptors.response.use(readUtcTimes)

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`

  return config
})

api.interceptors.response.use(readUtcTimes, async (error) => {
  const request = error.config
  if (error.response?.status !== 401 || !request || request.isRetry) throw error

  try {
    await renewSession(sentToken(request.headers.Authorization))
  } catch {
    throw error
  }

  request.isRetry = true
  return api(request)
})

function sentToken(authorization: unknown) {
  return typeof authorization === "string" ? authorization.replace(/^Bearer /, "") : null
}
