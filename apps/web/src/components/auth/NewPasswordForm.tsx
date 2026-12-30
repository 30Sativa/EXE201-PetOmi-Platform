import type { ReactNode } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import AuthSubmitButton from "@/components/auth/AuthSubmitButton"
import PasswordField from "@/components/auth/PasswordField"
import FormStatusMessage from "@/components/ui/FormStatusMessage"
import { getErrorMessage } from "@/lib/apiError"
import { NewPasswordSchema, type NewPassword } from "@/schemas/auth.schema"

interface NewPasswordFormProps {
  title: string
  description: string
  submitLabel: string
  failure: { title: string; message: string }
  error: unknown
  isSaving: boolean
  onSubmit: (password: NewPassword) => void
  icon?: ReactNode
  eyebrow: string
  children?: ReactNode
}

/** Asks for a new password, twice. */
export default function NewPasswordForm({
  icon,
  eyebrow,
  title,
  description,
  submitLabel,
  failure,
  error,
  isSaving,
  onSubmit,
  children,
}: NewPasswordFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewPassword>({
    resolver: zodResolver(NewPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  })

  return (
    <>
      <div className="mb-7">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-po-text-subtle">{eyebrow}</span>
        <h1 className="mt-2 max-w-full break-words text-3xl font-extrabold leading-tight text-po-text">{title}</h1>
        <p className="mt-2 max-w-full break-words text-sm leading-6 text-po-text-muted">{description}</p>
      </div>

      <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
        <PasswordField
          label={<>Mật khẩu mới <span className="text-po-danger">*</span></>}
          autoComplete="new-password"
          placeholder="Tối thiểu 6 ký tự"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <PasswordField
          label={<>Xác nhận mật khẩu <span className="text-po-danger">*</span></>}
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu mới"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {error ? (
          <FormStatusMessage status="error" title={failure.title} message={getErrorMessage(error, failure.message)} />
        ) : null}

        <AuthSubmitButton label={submitLabel} busyLabel="Đang xử lý..." isBusy={isSaving} />
        {children}
      </form>
    </>
  )
}
