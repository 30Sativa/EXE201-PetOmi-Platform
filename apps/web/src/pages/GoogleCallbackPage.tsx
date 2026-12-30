import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"

import AuthLinkFailure from "@/components/auth/AuthLinkFailure"
import Seo from "@/components/common/Seo"
import { reportToOpener, useSignIn } from "@/hooks/useGoogleLogin"
import { getErrorMessage } from "@/lib/apiError"
import { exchangeAuthCodeApi } from "@/services/auth.service"

export default function GoogleCallbackPage() {
  const navigate = useNavigate()
  const signIn = useSignIn()
  const [searchParams] = useSearchParams()
  const [failure, setFailure] = useState<string | null>(null)

  useEffect(() => {
    const code = searchParams.get("code")

    // The code must not stay in the history of the browser.
    window.history.replaceState({}, "", window.location.pathname)

    if (!code) {
      navigate("/login", { replace: true })
      return
    }

    exchangeAuthCodeApi(code)
      .then((result) => {
        if (reportToOpener(result)) window.close()
        else signIn(result)
      })
      .catch((error) => setFailure(getErrorMessage(error, "Phiên đăng nhập với Google đã hết hạn. Vui lòng thử lại.")))
  }, [navigate, searchParams, signIn])

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Seo title="Đăng nhập với Google" path="/auth/callback" noindex />
      {failure ? (
        <AuthLinkFailure title="Không thể đăng nhập với Google" reason={failure} />
      ) : (
        <div className="text-center">
          <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-4 border-po-border border-t-po-primary" />
          <p className="text-sm text-po-text-muted">Đang đăng nhập với Google...</p>
        </div>
      )}
    </div>
  )
}
