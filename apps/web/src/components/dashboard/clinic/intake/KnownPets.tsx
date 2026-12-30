import { Search, UsersRound } from "lucide-react"
import { useState } from "react"

import QueryState from "@/components/dashboard/clinic/QueryState"
import EmptyState from "@/components/ui/EmptyState"
import { useKnownPets } from "@/hooks/useClinicQueries"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import type { PetOverviewMutation } from "@/hooks/usePetOverview"

import IntakeCard from "./IntakeCard"
import PetMatches from "./PetMatches"

export default function KnownPets({ overview }: { overview: PetOverviewMutation }) {
  const [text, setText] = useState("")
  const pets = useKnownPets(useDebouncedValue(text.trim(), 300))

  return (
    <IntakeCard icon={UsersRound} title="Thú cưng đã biết" description="Tìm thú cưng đã có lịch hẹn tại phòng khám này.">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-po-text-muted" />
        <input
          type="search"
          aria-label="Tìm thú cưng"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Tìm theo thú cưng, chủ nuôi, email, số điện thoại hoặc ID nội bộ"
          className="h-11 w-full rounded-xl border border-po-border bg-white pl-11 pr-4 text-sm text-po-text placeholder:text-po-text-subtle focus:border-po-primary focus:outline-none focus:ring-2 focus:ring-po-primary/20"
        />
      </label>
      <QueryState query={pets} errorTitle="Chưa tìm được thú cưng">
        {(found) =>
          found.length === 0 ? (
            <EmptyState
              icon={UsersRound}
              title="Không tìm thấy thú cưng đã biết"
              description="Quét QR hộ chiếu, nhập PetOmi ID hoặc tiếp tục tiếp nhận khách nếu đây là bệnh nhân mới."
            />
          ) : (
            <PetMatches pets={found} overview={overview} />
          )
        }
      </QueryState>
    </IntakeCard>
  )
}
