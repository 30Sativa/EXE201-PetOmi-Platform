import { useMutation, useQueryClient } from "@tanstack/react-query"
import { KeyRound } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"

import AuthCard from "@/components/auth/AuthCard"
import NewPasswordForm from "@/components/auth/NewPasswordForm"
import Seo from "@/components/common/Seo"
import { queryKeys } from "@/lib/queryKeys"
import { safeNextPath } from "@/lib/safeNextPath"
import { setPasswordApi } from "@/services/auth.service"
import type { GetCurrentUserResponse } from "@/types"

export default function SetPasswordPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()

  const setPassword = useMutation({
    mutationFn: setPasswordApi,
    onSuccess: () => {
      // The guard of the next page would send the user back here until it knows about the password.
      queryClient.setQueryData<GetCurrentUserResponse>(queryKeys.me, (me) => me && { ...me, hasPassword: true })
      navigate(safeNextPath(searchParams.get("next"), "/complete-profile"), { replace: true })
    },
  })

  return (
    <AuthCard>
      <Seo title="Thiết lập mật khẩu" path="/set-password" noindex />
      <NewPasswordForm
        icon={
          <div className="mb-5 grid size-14 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
            <KeyRound className="size-7" />
          </div>
        }
        eyebrow="Đăng nhập bằng Google"
        title="Thiết lập mật khẩu"
        description="Tạo mật khẩu để lần sau bạn có thể đăng nhập bằng email và mật khẩu."
        submitLabel="Lưu mật khẩu"
        failure={{
          title: "Chưa thể thiết lập mật khẩu",
          message: "Không thể thiết lập mật khẩu. Vui lòng thử lại.",
        }}
        error={setPassword.error}
        isSaving={setPassword.isPending}
        onSubmit={(password) => setPassword.mutate(password)}
      />
    </AuthCard>
  )
}
