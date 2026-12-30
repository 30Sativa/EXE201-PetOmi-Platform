import { AlertTriangle, CalendarClock, Download, FileText, HeartPulse, Pill, ShieldCheck, Stethoscope, type LucideIcon } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import Avatar from "@/components/ui/Avatar"
import EmptyState from "@/components/ui/EmptyState"
import { appointmentStatusLabel, appointmentTypeLabel, examinationStatusLabel, petSpeciesLabel } from "@/lib/clinicDisplay"
import { formatDate, formatDateTime, formatTime } from "@/lib/format"
import { medicalRecordTypeLabel, neuteredLabel, petGenderLabel, shareScopeLabel } from "@/lib/petDisplay"
import type { PetHealthOverviewResponse } from "@/types"

const SHOWN_ENTRIES = 6

const ALERTS: Record<string, string> = { Allergy: "Dị ứng", ChronicCondition: "Bệnh mạn tính" }
const SEVERITIES: Record<string, string> = { High: "Mức cao", Medium: "Mức trung bình" }

export default function PetOverview({ overview }: { overview: PetHealthOverviewResponse }) {
  const { pet, owner, healthProfile, access } = overview
  const isShared = access.source === "HealthShareCode"
  const details = [petSpeciesLabel(pet.species), pet.breed, pet.gender ? petGenderLabel(pet.gender) : null, pet.ageText]

  return (
    <div className="grid gap-4">
      <section className="grid gap-4 rounded-[24px] border border-po-border bg-white p-5 shadow-sm shadow-orange-200/15 md:grid-cols-[1fr_auto]">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar src={pet.avatarUrl} alt={pet.name} size="lg" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-2xl font-extrabold text-po-text">{pet.name}</h2>
              <span className="rounded-full bg-po-primary-soft px-2.5 py-0.5 text-xs font-semibold text-po-primary">{shareScopeLabel(access.scope)}</span>
            </div>
            <p className="mt-1 text-sm text-po-text-muted">{details.filter(Boolean).join(" · ")}</p>
            <p className="mt-2 text-xs text-po-text-subtle">
              PetOmi ID: {pet.publicPetCode ?? "-"} · Quyền xem: {isShared ? "mã chia sẻ của chủ nuôi" : "lịch hẹn tại phòng khám"}
            </p>
          </div>
        </div>
        <div className="grid content-center gap-3">
          <div className="grid gap-1 rounded-2xl bg-po-surface-muted px-4 py-3 text-sm">
            <span className="font-semibold text-po-text">Thời hạn xem</span>
            <span className="text-po-text-muted">{access.expiresAt ? `Đến ${formatDateTime(access.expiresAt)}` : "Theo quan hệ với phòng khám"}</span>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-po-border bg-white px-4 text-sm font-semibold text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-text"
          >
            <Download className="size-4" />
            Tải/In hồ sơ
          </button>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Fact
          icon={HeartPulse}
          label="Cân nặng"
          value={healthProfile?.currentWeightKg ? `${healthProfile.currentWeightKg} kg` : "-"}
          note={healthProfile?.updatedAt ? `Cập nhật ${formatDate(healthProfile.updatedAt)}` : "Chưa cập nhật"}
        />
        <Fact
          icon={ShieldCheck}
          label="Microchip"
          value={healthProfile?.microchipNumber ?? "-"}
          note={healthProfile?.isNeutered ? neuteredLabel(healthProfile.isNeutered) : "Chưa ghi nhận triệt sản"}
        />
        <Fact
          icon={Stethoscope}
          label="Liên hệ chủ nuôi"
          value={owner?.fullName ?? owner?.email ?? "Không được chia sẻ"}
          note={[owner?.phone, owner?.email].filter(Boolean).join(" · ") || "Chưa có thông tin liên hệ"}
        />
      </div>

      {overview.alerts.length > 0 ? (
        <DashboardSection title="Cảnh báo y tế">
          <div className="grid gap-2">
            {overview.alerts.map((alert, index) => (
              <div key={`${alert.type}-${index}`} className="flex items-start gap-3 rounded-2xl border border-po-warning/25 bg-po-warning-soft px-4 py-3">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-po-warning" />
                <div>
                  <p className="text-sm font-bold text-po-text">{alert.title}</p>
                  <p className="text-xs text-po-text-muted">
                    {ALERTS[alert.type] ?? alert.type} · {SEVERITIES[alert.severity] ?? alert.severity}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </DashboardSection>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        <Entries
          title="Hồ sơ y tế"
          icon={FileText}
          emptyTitle="Không có hồ sơ y tế"
          entries={overview.medicalRecords.map((record) => ({
            id: record.medicalRecordId,
            title: record.title,
            meta: `${medicalRecordTypeLabel(record.recordType)} · ${formatDate(record.recordDate)}`,
            note: record.description ?? record.clinicName,
          }))}
        />
        <Entries
          title="Phiếu khám"
          icon={Stethoscope}
          emptyTitle="Không có phiếu khám"
          entries={overview.examinations.map((examination) => ({
            id: examination.examinationId,
            title: examination.diagnosis || examination.chiefComplaint || "Phiếu khám",
            meta: `${examinationStatusLabel(examination.status)} · ${formatDate(examination.createdAt)}`,
            note: examination.examinationNotes ?? examination.treatmentPlan,
          }))}
        />
        <Entries
          title="Toa thuốc"
          icon={Pill}
          emptyTitle="Không có toa thuốc"
          entries={overview.prescriptions.map((prescription) => ({
            id: prescription.prescriptionId,
            title: prescription.medicationName,
            meta: `${prescription.dosage} · ${prescription.frequency} · ${prescription.durationDays} ngày`,
            note: prescription.instructions,
          }))}
        />
        <Entries
          title="Lịch hẹn"
          icon={CalendarClock}
          emptyTitle="Không có lịch hẹn"
          entries={overview.appointments.map((appointment) => ({
            id: appointment.appointmentId,
            title: appointmentTypeLabel(appointment.appointmentType),
            meta: `${appointmentStatusLabel(appointment.status)} · ${formatDate(appointment.appointmentDate)} ${formatTime(appointment.startTime)}`,
            note: appointment.notes ?? (appointment.isWalkIn ? "Khách vãng lai" : null),
          }))}
        />
      </div>
    </div>
  )
}

function Fact({ icon: Icon, label, value, note }: { icon: LucideIcon; label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-po-border bg-white p-4">
      <div className="flex items-center gap-2 text-po-text-muted">
        <Icon className="size-4" />
        <span className="text-xs font-semibold uppercase">{label}</span>
      </div>
      <p className="mt-2 break-words text-lg font-extrabold text-po-text">{value}</p>
      <p className="mt-1 text-xs text-po-text-muted">{note}</p>
    </div>
  )
}

interface EntriesProps {
  title: string
  icon: LucideIcon
  emptyTitle: string
  entries: Array<{ id: string; title: string; meta: string; note?: string | null }>
}

function Entries({ title, icon, emptyTitle, entries }: EntriesProps) {
  return (
    <DashboardSection title={title}>
      {entries.length === 0 ? (
        <EmptyState icon={icon} title={emptyTitle} description="Chưa có dữ liệu, hoặc chủ nuôi không chia sẻ phần này." />
      ) : (
        <div className="grid gap-3">
          {entries.slice(0, SHOWN_ENTRIES).map((entry) => (
            <div key={entry.id} className="rounded-2xl border border-po-border bg-po-surface-muted px-4 py-3">
              <p className="font-bold text-po-text">{entry.title}</p>
              <p className="mt-1 text-xs text-po-text-muted">{entry.meta}</p>
              {entry.note ? <p className="mt-2 text-sm text-po-text-muted">{entry.note}</p> : null}
            </div>
          ))}
        </div>
      )}
    </DashboardSection>
  )
}
