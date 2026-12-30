import { ArrowRight, ClipboardPlus, KeyRound, LogIn } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"

import ClinicGate from "@/components/dashboard/clinic/ClinicGate"
import CodeSearch from "@/components/dashboard/clinic/intake/CodeSearch"
import IntakeCard from "@/components/dashboard/clinic/intake/IntakeCard"
import type { IntakeCode } from "@/components/dashboard/clinic/intake/intakeCode"
import KnownPets from "@/components/dashboard/clinic/intake/KnownPets"
import OverviewResult from "@/components/dashboard/clinic/intake/OverviewResult"
import PetCodeLookup from "@/components/dashboard/clinic/intake/PetCodeLookup"
import QrScanner from "@/components/dashboard/clinic/intake/QrScanner"
import TabFilter from "@/components/ui/TabFilter"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { usePetOverview } from "@/hooks/usePetOverview"
import { CLINIC_PERMISSIONS, hasClinicPermission } from "@/lib/clinicPermissions"

const TABS = [
  { value: "code", label: "Quét QR" },
  { value: "petomi-id", label: "PetOmi ID" },
  { value: "known-pets", label: "Thú cưng đã biết" },
  { value: "guest", label: "Tiếp nhận khách" },
] as const

export default function ClinicPetIntakePage() {
  return (
    <ClinicGate>
      <PetIntake />
    </ClinicGate>
  )
}

function PetIntake() {
  const [searchParams] = useSearchParams()
  const linkedShareCode = searchParams.get("shareCode")?.trim().toUpperCase() ?? ""
  const linkedPetCode = searchParams.get("petCode")?.trim().toUpperCase() ?? ""
  const canOpenAppointments = hasClinicPermission(useCurrentClinic(), CLINIC_PERMISSIONS.VIEW_APPOINTMENTS)

  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>(
    linkedShareCode ? "code" : linkedPetCode ? "petomi-id" : "known-pets",
  )
  const [shareCode, setShareCode] = useState(linkedShareCode)
  const [scannedPetCode, setScannedPetCode] = useState(linkedPetCode)
  const overview = usePetOverview()
  const { mutate: openOverview } = overview

  useEffect(() => {
    if (linkedShareCode) openOverview({ shareCode: linkedShareCode })
  }, [linkedShareCode, openOverview])

  const handleScan = ({ type, code }: IntakeCode) => {
    if (type === "pet-code") {
      setScannedPetCode(code)
      setTab("petomi-id")
      return
    }
    setShareCode(code)
    openOverview({ shareCode: code })
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <section className="rounded-[28px] border border-po-border bg-white p-5 shadow-sm shadow-orange-200/15">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-po-text-subtle">Tiếp nhận</p>
            <h2 className="mt-1 text-2xl font-extrabold text-po-text">Mở hồ sơ sức khỏe thú cưng</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-po-text-muted">
              Quét QR hộ chiếu thú cưng hoặc nhập PetOmi ID để nhận diện nhanh. Mã chia sẻ sức khỏe là quyền xem tạm thời khi hồ sơ riêng tư chưa mở cho phòng khám.
            </p>
          </div>
          {canOpenAppointments ? (
            <Link
              to="/dashboard/clinic/appointments"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-po-border bg-white px-4 text-sm font-semibold text-po-text-muted transition hover:bg-po-surface-muted hover:text-po-text"
            >
              <ClipboardPlus className="size-4" />
              Lịch hẹn
            </Link>
          ) : null}
        </div>
        <TabFilter
          tabs={[...TABS]}
          activeTab={tab}
          onChange={(next) => {
            // A code that was scanned before is not to be looked up again.
            setScannedPetCode("")
            setTab(next)
          }}
          className="mt-5"
        />
      </section>

      {tab === "code" ? (
        <div className="grid gap-4">
          <QrScanner onScan={handleScan} />
          <IntakeCard
            icon={KeyRound}
            title="Nhập mã chia sẻ sức khỏe"
            description="Dán mã HLT do chủ nuôi cung cấp. Phạm vi truy cập được hệ thống kiểm soát."
          >
            <CodeSearch
              label="Mã chia sẻ sức khỏe"
              placeholder="HLT-ABC-123"
              code={shareCode}
              onCodeChange={setShareCode}
              onSearch={(code) => openOverview({ shareCode: code })}
              submitLabel="Mở hồ sơ"
              isBusy={overview.isPending}
            />
          </IntakeCard>
        </div>
      ) : null}
      {tab === "petomi-id" ? <PetCodeLookup scannedCode={scannedPetCode} overview={overview} /> : null}
      {tab === "known-pets" ? <KnownPets overview={overview} /> : null}
      {tab === "guest" ? (
        <IntakeCard
          icon={LogIn}
          title="Tiếp nhận khách dự phòng"
          description="Dùng màn hình lịch hẹn để tiếp nhận khách vãng lai hoặc cấp cứu khi chủ nuôi chưa có tài khoản, QR hộ chiếu, PetOmi ID hoặc mã chia sẻ."
          action={
            canOpenAppointments ? (
              <Link
                to="/dashboard/clinic/appointments"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
              >
                Mở lịch hẹn
                <ArrowRight className="size-4" />
              </Link>
            ) : null
          }
        />
      ) : null}

      <OverviewResult overview={overview} />
    </div>
  )
}
