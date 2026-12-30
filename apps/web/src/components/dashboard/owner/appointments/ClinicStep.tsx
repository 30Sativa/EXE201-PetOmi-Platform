import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { MapPin, Search } from "lucide-react"

import ChoiceCard from "@/components/dashboard/owner/appointments/ChoiceCard"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { queryKeys } from "@/lib/queryKeys"
import { searchClinicsApi } from "@/services/clinic.service"
import type { ClinicSearchResult } from "@/types"

interface ClinicStepProps {
  search: string
  onSearch: (search: string) => void
  chosen: ClinicSearchResult | null
  onChoose: (clinic: ClinicSearchResult) => void
}

export default function ClinicStep({ search, onSearch, chosen, onChoose }: ClinicStepProps) {
  const keyword = useDebouncedValue(search.trim())
  const clinics = useQuery({
    queryKey: queryKeys.bookableClinics(keyword),
    queryFn: () => searchClinicsApi({ keyword, pageSize: 10 }),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="grid gap-4">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-po-text-muted" />
        <input
          type="text"
          aria-label="Tìm phòng khám"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Tìm kiếm phòng khám..."
          className="h-11 w-full rounded-2xl border border-po-border bg-white pl-10 pr-4 text-sm text-po-text outline-none transition focus:border-po-primary focus:ring-2 focus:ring-po-primary/20"
        />
      </div>

      <WhenLoaded query={clinics}>
        {({ items }) =>
          items.length === 0 ? (
            <p className="py-6 text-center text-sm text-po-text-muted">Không tìm thấy phòng khám nào.</p>
          ) : (
            <div className="grid gap-2">
              {items.map((clinic) => (
                <ChoiceCard
                  key={clinic.clinicId}
                  title={clinic.clinicName}
                  subtitle={clinic.address ?? "Chưa có địa chỉ"}
                  icon={<MapPin className="size-4" />}
                  isChosen={clinic.clinicId === chosen?.clinicId}
                  onChoose={() => onChoose(clinic)}
                />
              ))}
            </div>
          )
        }
      </WhenLoaded>
    </div>
  )
}
