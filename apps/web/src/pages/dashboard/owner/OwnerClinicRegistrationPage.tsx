import { Building2, CheckCircle2, ClipboardCheck, type LucideIcon } from "lucide-react"

import RegisteredClinic from "@/components/dashboard/owner/clinic-registration/RegisteredClinic"
import RegistrationForm from "@/components/dashboard/owner/clinic-registration/RegistrationForm"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import { useMyClinic } from "@/hooks/useClinicQueries"
import { clinicStatusLabel } from "@/lib/clinicDisplay"
import { cn } from "@/lib/utils"

export default function OwnerClinicRegistrationPage() {
  const myClinic = useMyClinic()
  const clinic = myClinic.data

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Step
          icon={Building2}
          title="1. Hồ sơ phòng khám"
          text={clinic ? "Đã gửi hồ sơ phòng khám" : "Nhập thông tin để admin duyệt"}
          state={clinic ? "done" : "current"}
        />
        <Step
          icon={ClipboardCheck}
          title="2. Admin duyệt"
          text={clinic ? clinicStatusLabel(clinic.status) : "Chờ sau khi gửi hồ sơ"}
          state={clinic?.status === "Approved" ? "done" : "later"}
        />
      </div>

      <WhenLoaded query={myClinic}>
        {(registered) => (registered ? <RegisteredClinic clinic={registered} /> : <RegistrationForm />)}
      </WhenLoaded>
    </div>
  )
}

const STEP_STATES = {
  current: { box: "bg-white shadow-md shadow-orange-200/25 ring-po-primary/40", icon: "bg-po-primary text-white" },
  done: { box: "bg-white ring-po-success/25", icon: "bg-po-success-soft text-po-success" },
  later: { box: "opacity-80", icon: "bg-po-primary-soft text-po-primary" },
}

interface StepProps {
  icon: LucideIcon
  title: string
  text: string
  state: keyof typeof STEP_STATES
}

function Step({ icon, title, text, state }: StepProps) {
  const Icon = state === "done" ? CheckCircle2 : icon

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 rounded-[26px] bg-white/85 p-5 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80",
        STEP_STATES[state].box,
      )}
    >
      <div>
        <p className="text-sm font-extrabold text-po-text">{title}</p>
        <p className="mt-1 text-xs leading-5 text-po-text-muted">{text}</p>
      </div>
      <span className={cn("grid size-10 place-items-center rounded-2xl", STEP_STATES[state].icon)}>
        <Icon className="size-4" />
      </span>
    </div>
  )
}
