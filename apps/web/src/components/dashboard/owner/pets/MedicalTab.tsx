import { useState } from "react"
import { Activity, Pencil, Plus } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import MedicalRecordModal from "@/components/dashboard/owner/pets/MedicalRecordModal"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import { usePetMedicalRecords } from "@/hooks/usePets"
import { formatDate } from "@/lib/format"
import { MEDICAL_RECORD_TYPES, medicalRecordTypeLabel } from "@/lib/petDisplay"
import { cn } from "@/lib/utils"
import type { PetMedicalRecordResponse } from "@/types"

const FILTERS = [{ value: "all", label: "Tất cả" }, ...MEDICAL_RECORD_TYPES]

export default function MedicalTab({ petId }: { petId: string }) {
  const records = usePetMedicalRecords(petId)
  const [type, setType] = useState("all")
  const [isAdding, setIsAdding] = useState(false)
  const [editing, setEditing] = useState<PetMedicalRecordResponse | null>(null)

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              aria-pressed={type === filter.value}
              onClick={() => setType(filter.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                type === filter.value
                  ? "border-po-primary bg-po-primary/10 text-po-primary"
                  : "border-po-border bg-white text-po-text-muted hover:text-po-text",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <SmallButton icon={Plus} onClick={() => setIsAdding(true)}>Thêm hồ sơ</SmallButton>
      </div>

      <DashboardSection title="Hồ sơ y tế">
        <WhenLoaded query={records}>
          {(all) => {
            const shown = all.filter((record) => type === "all" || record.recordType === type)
            return shown.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="Không có hồ sơ y tế"
                description="Ghi nhận lịch sử khám, tiêm phòng và điều trị của thú cưng."
              />
            ) : (
              <div className="grid gap-3">
                {shown.map((record) => (
                  <MedicalRecordCard key={record.medicalRecordId} record={record} onEdit={() => setEditing(record)} />
                ))}
              </div>
            )
          }}
        </WhenLoaded>
      </DashboardSection>

      {isAdding ? <MedicalRecordModal petId={petId} onClose={() => setIsAdding(false)} /> : null}
      {editing ? <MedicalRecordModal petId={petId} record={editing} onClose={() => setEditing(null)} /> : null}
    </div>
  )
}

function MedicalRecordCard({ record, onEdit }: { record: PetMedicalRecordResponse; onEdit: () => void }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-po-border bg-white px-4 py-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold text-po-text">{record.title}</p>
          <span className="rounded-full bg-po-primary-soft px-2.5 py-0.5 text-xs font-semibold text-po-primary">
            {medicalRecordTypeLabel(record.recordType)}
          </span>
        </div>
        {record.description ? <p className="mt-1 text-sm text-po-text-muted">{record.description}</p> : null}
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-po-text-muted">
          <span>{formatDate(record.recordDate)}</span>
          {record.clinicName ? <span>{record.clinicName}</span> : null}
          {record.vetName ? <span>BS. {record.vetName}</span> : null}
          {record.medicationName ? <span>Thuốc: {record.medicationName}</span> : null}
          {record.dosage ? <span>Liều: {record.dosage}</span> : null}
        </div>
      </div>
      <button
        onClick={onEdit}
        aria-label={`Sửa ${record.title}`}
        className="grid size-8 place-items-center rounded-full border border-po-border text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-primary"
      >
        <Pencil className="size-3.5" />
      </button>
    </div>
  )
}
