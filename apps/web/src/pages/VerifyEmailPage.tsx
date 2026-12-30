import { useEffect } from "react"
import { Navigate, useNavigate, useSearchParams } from "react-router-dom"

import AuthLinkFailure from "@/components/auth/AuthLinkFailure"
import Seo from "@/components/common/Seo"
import { useVerifyEmail } from "@/hooks/useAuthQueries"
import { getErrorMessage } from "@/lib/apiError"

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get("token") ?? ""
  const { mutate, error } = useVerifyEmail()

  useEffect(() => {
    if (!token) return

    mutate(token, {
      onSuccess: (result) => navigate(result.isProfileCompleted ? "/dashboard" : "/complete-profile"),
    })
  }, [token, mutate, navigate])

  if (!token) return <Navigate to="/login" replace />

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Seo title="Xác minh email" path="/verify-email" noindex />
      {error ? (
        <AuthLinkFailure
          title="Chưa thể xác minh email"
          reason={getErrorMessage(error, "Liên kết xác minh không hợp lệ hoặc đã hết hạn.")}
        />
      ) : (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p>Đang xác minh email...</p>
        </div>
      )}
    </div>
  )
}
