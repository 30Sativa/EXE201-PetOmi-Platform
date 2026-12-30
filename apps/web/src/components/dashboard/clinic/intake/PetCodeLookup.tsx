import { useMutation } from "@tanstack/react-query"
import { IdCard } from "lucide-react"
import { useEffect, useState } from "react"

import { useCurrentClinic } from "@/hooks/useClinicQueries"
import type { PetOverviewMutation } from "@/hooks/usePetOverview"
import { getErrorMessage } from "@/lib/apiError"
import { searchClinicPetsApi } from "@/services/clinic.service"

import CodeSearch from "./CodeSearch"
import IntakeCard from "./IntakeCard"
import PetMatches from "./PetMatches"

interface PetCodeLookupProps {
  /** From the QR code or the link; it is looked up at once. */
  scannedCode: string
  overview: PetOverviewMutation
}

export default function PetCodeLookup({ scannedCode, overview }: PetCodeLookupProps) {
  const { clinicId } = useCurrentClinic()
  const { mutate: openOverview, reset: closeOverview } = overview
  const [code, setCode] = useState(scannedCode)
  const lookup = useMutation({
    mutationFn: ({ search }: { search: string; isScanned: boolean }) => searchClinicPetsApi(clinicId, { search, limit: 10 }),
    onMutate: () => closeOverview(),
    onSuccess: (pets, { isScanned }) => {
      if (isScanned && pets.length === 1) openOverview({ petId: pets[0].petId })
    },
  })
  const { mutate: search } = lookup

  useEffect(() => {
    if (scannedCode) search({ search: scannedCode, isScanned: true })
  }, [scannedCode, search])

  return (
    <IntakeCard
      icon={IdCard}
      title="Tra cứu PetOmi ID"
      description="Dùng PetOmi ID từ QR hộ chiếu để nhận diện thú cưng. Hồ sơ sức khỏe riêng tư chỉ mở khi chủ nuôi đã cấp quyền hoặc phòng khám có quan hệ hợp lệ."
    >
      <CodeSearch
        label="PetOmi ID"
        placeholder="PO-ABC-123"
        code={code}
        onCodeChange={setCode}
        onSearch={(typed) => search({ search: typed, isScanned: false })}
        submitLabel="Tra cứu"
        isBusy={lookup.isPending}
      />
      {lookup.isError ? (
        <p role="alert" className="rounded-2xl border border-po-warning/30 bg-po-warning-soft px-4 py-3 text-sm font-semibold text-po-warning">
          {getErrorMessage(lookup.error, "Không thể tra cứu PetOmi ID này.")}
        </p>
      ) : null}
      {lookup.data?.length === 0 ? (
        <p className="rounded-2xl border border-po-border bg-po-surface-muted px-4 py-3 text-sm text-po-text-muted">
          Không tìm thấy thú cưng nào với mã này. Hãy kiểm tra lại PetOmi ID trên hộ chiếu hoặc tiếp tục tiếp nhận khách.
        </p>
      ) : null}
      {lookup.data?.length ? <PetMatches pets={lookup.data} overview={overview} /> : null}
    </IntakeCard>
  )
}
