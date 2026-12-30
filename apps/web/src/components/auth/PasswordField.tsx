import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"

import AuthField, { type AuthFieldProps } from "@/components/auth/AuthField"

export default function PasswordField(props: Omit<AuthFieldProps, "type" | "button">) {
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? EyeOff : Eye

  return (
    <AuthField
      {...props}
      type={isVisible ? "text" : "password"}
      button={
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          aria-label={isVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-xl text-po-text-muted transition hover:bg-white hover:text-po-text"
        >
          <Icon className="size-4" />
        </button>
      }
    />
  )
}
