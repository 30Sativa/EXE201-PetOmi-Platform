import { cn } from "@/lib/utils"
import type { AdminUserListResponse } from "@/types"

interface UserInitialProps {
  user: Pick<AdminUserListResponse, "fullName" | "email">
  className?: string
}

export default function UserInitial({ user, className }: UserInitialProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full bg-[#FFE4BF] text-sm font-extrabold text-[#B96A00] ring-1 ring-[#FFD8A0]",
        className,
      )}
    >
      {(user.fullName || user.email).charAt(0).toUpperCase()}
    </span>
  )
}
