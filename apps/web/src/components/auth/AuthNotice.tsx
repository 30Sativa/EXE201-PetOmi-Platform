import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { cn } from "@/lib/utils"

interface AuthNoticeProps {
  icon: LucideIcon
  tone: "success" | "danger"
  title: string
  description: string
  action: { to: string; label: string }
}

/** Takes the place of a form that is done or cannot be used. */
export default function AuthNotice({ icon: Icon, tone, title, description, action }: AuthNoticeProps) {
  return (
    <div className="text-center">
      <div
        className={cn(
          "mx-auto grid size-14 place-items-center rounded-2xl",
          tone === "success" ? "bg-po-success-soft text-po-success" : "bg-po-danger-soft text-po-danger",
        )}
      >
        <Icon className="size-7" />
      </div>
      <h1 className="mx-auto mt-5 max-w-md break-words text-2xl font-extrabold leading-tight text-po-text sm:text-3xl">
        {title}
      </h1>
      <p className="mx-auto mt-3 max-w-md break-words text-sm leading-6 text-po-text-muted">{description}</p>
      <Link
        to={action.to}
        className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-po-primary px-6 text-sm font-semibold text-white shadow-lg shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-po-primary-hover"
      >
        {action.label}
      </Link>
    </div>
  )
}
