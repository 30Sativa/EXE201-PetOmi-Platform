import { useMutation } from "@tanstack/react-query"
import { CheckCircle2, KeyRound } from "lucide-react"
import { useSearchParams } from "react-router-dom"

import AuthCard from "@/components/auth/AuthCard"
import AuthHeader from "@/components/auth/AuthHeader"
import AuthNotice from "@/components/auth/AuthNotice"
import BackToLoginLink from "@/components/auth/BackToLoginLink"
import NewPasswordForm from "@/components/auth/NewPasswordForm"
import Seo from "@/components/common/Seo"
import type { NewPassword } from "@/schemas/auth.schema"
import { resetPasswordApi } from "@/services/auth.service"

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")

  const resetPassword = useMutation({
    mutationFn: (password: NewPassword) => resetPasswordApi({ token: token ?? "", ...password }),
  })

  return (
    <AuthCard header={<AuthHeader backTo="/login" backLabel="Quay lại đăng nhập" />}>
      <Seo title="Đặt lại mật khẩu" path="/reset-password" noindex />
      {!token ? (
        <AuthNotice
          icon={KeyRound}
          tone="danger"
          title="Liên kết không còn hợp lệ"
          description="Link đặt lại mật khẩu có thể đã hết hạn hoặc bị thiếu token. Hãy yêu cầu một liên kết mới."
          action={{ to: "/forgot-password", label: "Yêu cầu liên kết mới" }}
        />
      ) : resetPassword.isSuccess ? (
        <AuthNotice
          icon={CheckCircle2}
          tone="success"
          title="Mật khẩu đã được cập nhật"
          description="Bạn có thể đăng nhập lại bằng mật khẩu mới."
          action={{ to: "/login", label: "Đăng nhập ngay" }}
        />
      ) : (
        <NewPasswordForm
          eyebrow="Tài khoản"
          title="Đặt lại mật khẩu"
          description="Tạo mật khẩu mới để tiếp tục quản lý hồ sơ thú cưng trên PetOmi."
          submitLabel="Đặt lại mật khẩu"
          failure={{
            title: "Chưa thể đặt lại mật khẩu",
            message: "Đặt lại mật khẩu thất bại. Liên kết có thể đã hết hạn.",
          }}
          error={resetPassword.error}
          isSaving={resetPassword.isPending}
          onSubmit={(password) => resetPassword.mutate(password)}
        >
          <BackToLoginLink />
        </NewPasswordForm>
      )}
    </AuthCard>
  )
}
