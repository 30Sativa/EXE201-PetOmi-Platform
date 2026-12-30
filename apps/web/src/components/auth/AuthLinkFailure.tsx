import { Link } from "react-router-dom"

import FormStatusMessage from "@/components/ui/FormStatusMessage"

/** Shown when a link of an email or of Google did not work. */
export default function AuthLinkFailure({ title, reason }: { title: string; reason: string }) {
  return (
    <div className="grid max-w-md gap-4 rounded-xl border bg-white p-6 text-center shadow-sm">
      <FormStatusMessage status="error" title={title} message={reason} />
      <Link to="/login" className="text-sm font-semibold text-po-primary">
        Đến trang đăng nhập
      </Link>
    </div>
  )
}
