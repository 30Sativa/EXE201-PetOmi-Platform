import { nameOfOwner } from "@/components/dashboard/admin/subscriptions/subscriptionDisplay"
import { maskEmail } from "@/lib/format"

interface OwnerBlockProps {
  owner: { ownerName?: string | null; ownerEmail?: string | null; ownerUserId?: string | null }
}

export default function OwnerBlock({ owner }: OwnerBlockProps) {
  const name = nameOfOwner(owner)

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#14372f] text-xs font-extrabold text-white">
        {name.slice(0, 2).toUpperCase()}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-extrabold text-po-text">{name}</p>
        <p className="mt-0.5 truncate text-xs font-semibold text-po-text-muted">{maskEmail(owner.ownerEmail)}</p>
      </div>
    </div>
  )
}
