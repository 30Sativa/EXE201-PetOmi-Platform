import { Bot, ChevronDown, Crown, PawPrint } from "lucide-react"
import { Link } from "react-router-dom"

import { usePets } from "@/hooks/usePets"
import { cn } from "@/lib/utils"

interface ChatHeaderProps {
  isConnected: boolean
  petId: string
  /** A conversation keeps the pet it began with. */
  isPetFixed: boolean
  onPetChange: (petId: string) => void
}

export default function ChatHeader({ isConnected, petId, isPetFixed, onPetChange }: ChatHeaderProps) {
  const { data: pets } = usePets()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-po-border/80 px-5 py-4">
      <div className="flex min-w-0 items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary shadow-sm shadow-orange-200">
          <Bot className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="mb-1 inline-flex rounded-md bg-po-primary-soft px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-po-primary">
            PetOmi AI
          </p>
          <h2 className="truncate text-xl font-extrabold text-po-text">Tư vấn chăm sóc thú cưng</h2>
          <p className="mt-1 text-sm font-medium text-po-text-muted">
            Chat gọn như trợ lý AI, không trộn phần gói dịch vụ vào hội thoại.
          </p>
        </div>
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
        <Link
          to="/dashboard/owner/ai-plan"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-po-primary-soft px-3 text-sm font-extrabold text-po-primary ring-1 ring-po-border/70 transition hover:bg-po-primary hover:text-white"
        >
          <Crown className="size-4" />
          Gói AI
        </Link>

        <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
          <PawPrint className="pointer-events-none absolute left-4 top-3 size-4 text-po-primary" />
          <select
            aria-label="Thú cưng"
            value={petId}
            onChange={(event) => onPetChange(event.target.value)}
            disabled={isPetFixed}
            className="h-10 w-full appearance-none truncate rounded-full border border-po-border bg-white pl-10 pr-10 text-sm font-semibold text-po-text shadow-sm shadow-orange-100/40 outline-none transition hover:border-po-border-strong focus:border-po-primary disabled:cursor-not-allowed disabled:bg-po-surface-muted/70 disabled:text-po-text-muted"
          >
            <option value="">Chưa chọn thú cưng</option>
            {pets?.map((pet) => (
              <option key={pet.petId} value={pet.petId}>
                {pet.name}
              </option>
            ))}
            {petId && !pets?.some((pet) => pet.petId === petId) ? <option value={petId}>Thú cưng đã chọn</option> : null}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-3 size-4 text-po-text-subtle" />
        </div>

        <span
          className={cn(
            "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-[10px] font-bold uppercase tracking-[0.08em] ring-1",
            isConnected
              ? "bg-po-accent-soft/70 text-po-success ring-po-accent-soft"
              : "bg-po-surface-muted text-po-text-muted ring-po-border",
          )}
        >
          <span className={cn("size-1.5 rounded-full", isConnected ? "bg-po-success" : "bg-po-text-subtle")} />
          {isConnected ? "Trực tuyến" : "Đang kết nối"}
        </span>
      </div>
    </div>
  )
}
