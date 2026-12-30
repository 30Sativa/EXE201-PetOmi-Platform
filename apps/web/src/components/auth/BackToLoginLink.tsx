import { ArrowLeft } from "lucide-react"
import { Link } from "react-router-dom"

export default function BackToLoginLink() {
  return (
    <Link
      to="/login"
      className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-po-primary no-underline transition hover:text-po-primary-hover"
    >
      <ArrowLeft className="size-4" />
      Quay lại đăng nhập
    </Link>
  )
}
