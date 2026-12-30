import { api, publicApi } from "@/lib/axios"
import type { ForgotPasswordRequest, LoginRequest, NewPassword, RegisterRequest } from "@/schemas/auth.schema"
import { unwrapMessage, unwrapResponse } from "@/services/api-response"
import type { GetCurrentUserResponse, LoginResponse, VerifyEmailResponse } from "@/types"

export const loginApi = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await publicApi.post("/auth/login", data)
  return unwrapResponse<LoginResponse>(response)
}

export const registerApi = async (data: RegisterRequest): Promise<void> => {
  await publicApi.post("/auth/register", data)
}

export const forgotPasswordApi = async (data: ForgotPasswordRequest): Promise<void> => {
  await publicApi.post("/auth/forgot-password", data)
}

export const resetPasswordApi = async (data: NewPassword & { token: string }): Promise<void> => {
  await publicApi.post("/auth/reset-password", data)
}

export const resendVerificationApi = async (email: string): Promise<string> => {
  const response = await publicApi.post("/auth/resend-verification", { email })
  return unwrapMessage(response)
}

export const verifyEmailApi = async (token: string): Promise<VerifyEmailResponse> => {
  const response = await publicApi.get("/auth/verify-email", { params: { token } })
  return unwrapResponse<VerifyEmailResponse>(response)
}

export const exchangeAuthCodeApi = async (code: string): Promise<LoginResponse> => {
  const response = await publicApi.get("/auth/exchange-code", { params: { code } })
  return unwrapResponse<LoginResponse>(response)
}

export const getMeApi = async (): Promise<GetCurrentUserResponse> => {
  const response = await api.get("/auth/me")
  return unwrapResponse<GetCurrentUserResponse>(response)
}

export const setPasswordApi = async (data: NewPassword): Promise<void> => {
  await api.post("/auth/set-password", data)
}

export const logoutApi = async (refreshToken: string): Promise<void> => {
  await api.post("/auth/logout", { refreshToken })
}
