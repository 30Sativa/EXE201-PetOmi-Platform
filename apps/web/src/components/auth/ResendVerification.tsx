import { useMutation } from "@tanstack/react-query"

import { getErrorMessage } from "@/lib/apiError"
import { resendVerificationApi } from "@/services/auth.service"

export default function ResendVerification({ email }: { email: string }) {
  const resend = useMutation({ mutationFn: resendVerificationApi })

  return (
    <div className="rounded-2xl border border-po-primary/25 bg-po-primary-soft/35 px-4 py-3 text-sm text-po-text-muted">
      <p className="font-semibold text-po-text">Email xác thực đã hết hạn hoặc chưa được mở?</p>
      <p className="mt-1 leading-5">Gửi lại một liên kết mới đến {email}.</p>
      <button
        type="button"
        disabled={resend.isPending}
        onClick={() => resend.mutate(email)}
        className="mt-3 font-semibold text-po-primary transition hover:text-po-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {resend.isPending ? "Đang gửi lại..." : "Gửi lại email xác thực"}
      </button>
      {resend.isSuccess ? (
        <p role="status" className="mt-2 text-sm font-semibold text-po-success">{resend.data}</p>
      ) : null}
      {resend.isError ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-po-danger">
          {getErrorMessage(resend.error, "Không thể gửi lại email. Vui lòng thử lại sau.")}
        </p>
      ) : null}
    </div>
  )
}
