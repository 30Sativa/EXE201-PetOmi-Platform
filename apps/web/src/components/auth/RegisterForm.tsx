import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"

import AuthField from "@/components/auth/AuthField"
import AuthSubmitButton from "@/components/auth/AuthSubmitButton"
import PasswordField from "@/components/auth/PasswordField"
import FormStatusMessage from "@/components/ui/FormStatusMessage"
import { getErrorMessage } from "@/lib/apiError"
import { RegisterRequestSchema, type RegisterRequest } from "@/schemas/auth.schema"
import { registerApi } from "@/services/auth.service"

export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterRequest>({
    resolver: zodResolver(RegisterRequestSchema),
    defaultValues: { email: "", password: "", confirmPassword: "", referralCode: "" },
  })
  const createAccount = useMutation({
    mutationFn: (account: RegisterRequest) =>
      registerApi({ ...account, referralCode: account.referralCode || undefined }),
  })

  return (
    <form className="grid gap-5" onSubmit={handleSubmit((account) => createAccount.mutate(account))}>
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
        autoComplete="new-password"
        placeholder="Tối thiểu 6 ký tự"
        hint="Dùng ít nhất 6 ký tự để bảo vệ tài khoản."
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordField
        label="Xác nhận mật khẩu"
        autoComplete="new-password"
        placeholder="Nhập lại mật khẩu"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <AuthField
        label={<>Mã giới thiệu <span className="font-normal text-po-text-subtle">(tùy chọn)</span></>}
        autoComplete="off"
        placeholder="Nhập mã nếu được bạn bè giới thiệu"
        hint="Người giới thiệu bạn sẽ được cộng thêm lượt trò chuyện AI."
        error={errors.referralCode?.message}
        {...register("referralCode")}
      />

      {createAccount.isSuccess ? (
        <FormStatusMessage
          status="success"
          title="Đăng ký thành công"
          message="Hãy kiểm tra email để xác minh tài khoản."
        />
      ) : null}
      {createAccount.isError ? (
        <FormStatusMessage
          status="error"
          title="Chưa thể tạo tài khoản"
          message={getErrorMessage(createAccount.error, "Đăng ký thất bại. Vui lòng thử lại.")}
        />
      ) : null}

      <AuthSubmitButton label="Tạo tài khoản" busyLabel="Đang tạo tài khoản..." isBusy={createAccount.isPending} />

      <p className="text-center text-sm text-po-text-muted">
        Đã có tài khoản?{" "}
        <Link to="/login" replace className="font-semibold text-po-primary transition hover:text-po-primary-hover">
          Đăng nhập
        </Link>
      </p>
    </form>
  )
}
