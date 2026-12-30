import { ArrowLeft } from "lucide-react"
import { Link } from "react-router-dom"

interface AuthHeaderProps {
  backTo: string
  backLabel: string
}

export default function AuthHeader({ backTo, backLabel }: AuthHeaderProps) {
  return (
    <header className="mx-auto flex min-h-20 w-full max-w-[1200px] items-center justify-between gap-4 px-3 sm:px-6">
      <Link
        to="/"
        aria-label="Trang chủ PetOmi"
        className="flex items-center gap-2 font-extrabold text-po-text no-underline"
      >
        <img
          src="/logo.jpg"
          alt="Logo PetOmi"
          width={40}
          height={40}
          className="size-10 rounded-2xl bg-white object-cover shadow-lg shadow-orange-200/40"
        />
        <span>PetOmi</span>
      </Link>

      <Link
        to={backTo}
        aria-label={backLabel}
        className="inline-flex items-center gap-2 text-sm font-semibold text-po-text-muted no-underline transition hover:text-po-primary"
      >
        <ArrowLeft className="size-4" />
        <span className="hidden sm:inline">{backLabel}</span>
      </Link>
    </header>
  )
}
