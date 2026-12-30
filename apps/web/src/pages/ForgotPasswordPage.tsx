import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { Clock3, MailCheck, ShieldCheck } from "lucide-react"
import { useForm } from "react-hook-form"

import AuthField from "@/components/auth/AuthField"
import AuthSplitPage from "@/components/auth/AuthSplitPage"
import AuthSubmitButton from "@/components/auth/AuthSubmitButton"
import BackToLoginLink from "@/components/auth/BackToLoginLink"
import Seo from "@/components/common/Seo"
import FormStatusMessage from "@/components/ui/FormStatusMessage"
import { getErrorMessage } from "@/lib/apiError"
import { ForgotPasswordRequestSchema, type ForgotPasswordRequest } from "@/schemas/auth.schema"
import { forgotPasswordApi } from "@/services/auth.service"

const ASIDE = {
  eyebrow: "Khôi phục tài khoản",
  headline: "Lấy lại quyền truy cập PetOmi.",
  description:
    "Nhập email bạn đã dùng để đăng ký. Chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu bằng một liên kết bảo mật.",
  image: {
    src: "/vet-clinic.png",
    alt: "Bác sĩ thú y trong phòng khám đang chuẩn bị thông tin chăm sóc cho thú cưng",
  },
  caption: "Tài khoản an toàn thì hồ sơ thú cưng cũng được bảo vệ tốt hơn.",
  highlights: [
    {
      icon: MailCheck,
      title: "Kiểm tra email",
      text: "PetOmi gửi hướng dẫn đặt lại mật khẩu vào email đã đăng ký.",
    },
    {
      icon: ShieldCheck,
      title: "Liên kết an toàn",
      text: "Đường dẫn khôi phục có thời hạn để bảo vệ tài khoản của bạn.",
    },
    {
      icon: Clock3,
      title: "Hoàn tất nhanh",
      text: "Sau khi mở email, bạn chỉ cần tạo mật khẩu mới và đăng nhập lại.",
    },
  ],
}

const FORM = {
  label: "Biểu mẫu khôi phục mật khẩu",
  eyebrow: "Tài khoản",
  title: "Quên mật khẩu",
  description: "Link khôi phục sẽ được gửi nếu email tồn tại trong hệ thống.",
}

export default function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordRequest>({
    resolver: zodResolver(ForgotPasswordRequestSchema),
    defaultValues: { email: "" },
  })
  const sendMail = useMutation({ mutationFn: forgotPasswordApi })

  return (
    <AuthSplitPage back={{ to: "/login", label: "Quay lại đăng nhập" }} aside={ASIDE} form={FORM}>
      <Seo title="Quên mật khẩu" path="/forgot-password" noindex />
      <form className="grid gap-5" onSubmit={handleSubmit((data) => sendMail.mutate(data))}>
        <AuthField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="owner@petomi.vn"
          error={errors.email?.message}
          {...register("email")}
        />

        {sendMail.isSuccess ? (
          <FormStatusMessage
            status="success"
            title="Kiểm tra hộp thư của bạn"
            message="Email đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư."
          />
        ) : null}
        {sendMail.isError ? (
          <FormStatusMessage
            status="error"
            title="Chưa gửi được email"
            message={getErrorMessage(sendMail.error, "Không thể gửi email đặt lại mật khẩu.")}
          />
        ) : null}

        <AuthSubmitButton label="Gửi email khôi phục" busyLabel="Đang gửi..." isBusy={sendMail.isPending} />
        <BackToLoginLink />
      </form>
    </AuthSplitPage>
  )
}
