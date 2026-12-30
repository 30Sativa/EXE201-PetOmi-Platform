import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"

import AuthField from "@/components/auth/AuthField"
import AuthSubmitButton from "@/components/auth/AuthSubmitButton"
import GoogleLoginButton from "@/components/auth/GoogleLoginButton"
import PasswordField from "@/components/auth/PasswordField"
import ResendVerification from "@/components/auth/ResendVerification"
import FormStatusMessage from "@/components/ui/FormStatusMessage"
import { useSignIn } from "@/hooks/useGoogleLogin"
import { getErrorMessage } from "@/lib/apiError"
import { getDeviceInfo } from "@/lib/device"
import { LoginRequestSchema, type LoginRequest } from "@/schemas/auth.schema"
import { loginApi } from "@/services/auth.service"

/** The API has no code for this refusal, only its text. */
const isUnverifiedEmail = (reason: string) => reason.toLocaleLowerCase("vi-VN").includes("xác minh email")

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    resolver: zodResolver(LoginRequestSchema),
    defaultValues: { email: "", password: "" },
  })
  const signIn = useSignIn()
  const login = useMutation({
    mutationFn: (credentials: LoginRequest) => loginApi({ ...credentials, ...getDeviceInfo() }),
    onSuccess: signIn,
  })
  const failure = login.isError ? getErrorMessage(login.error, "Đăng nhập thất bại. Vui lòng thử lại.") : null

  return (
    <form className="grid gap-5" onSubmit={handleSubmit((credentials) => login.mutate(credentials))}>
      <AuthField
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="owner@petomi.vn"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordField
        label="Mật khẩu"
        labelAction={
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-po-primary no-underline transition hover:text-po-primary-hover"
          >
            Quên mật khẩu?
          </Link>
        }
        autoComplete="current-password"
        placeholder="Nhập mật khẩu"
        error={errors.password?.message}
        {...register("password")}
      />

      {failure ? <FormStatusMessage status="error" title="Không thể đăng nhập" message={failure} /> : null}
      {failure && isUnverifiedEmail(failure) ? <ResendVerification email={login.variables?.email ?? ""} /> : null}

      <AuthSubmitButton label="Đăng nhập" busyLabel="Đang đăng nhập..." isBusy={login.isPending} />

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-po-border" />
        <span className="text-xs text-po-text-muted">hoặc</span>
        <div className="h-px flex-1 bg-po-border" />
      </div>

      <GoogleLoginButton />

      <p className="text-center text-sm text-po-text-muted">
        Chưa có tài khoản?{" "}
        <Link
          to="/register"
          replace
          className="font-semibold text-po-primary transition hover:text-po-primary-hover"
        >
          Đăng ký ngay
        </Link>
      </p>
    </form>
  )
}
