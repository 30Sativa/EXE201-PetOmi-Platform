import { UserPlus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { SelectField, TextField } from "@/components/ui/fields"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { ASSIGNABLE_ROLES } from "@/lib/clinicDisplay"
import { assignClinicStaffApi } from "@/services/clinic.service"
import type { AssignableStaffRole } from "@/types"

export default function AddStaffForm() {
  const { clinicId } = useCurrentClinic()
  const [vetEmail, setVetEmail] = useState("")
  const [role, setRole] = useState<AssignableStaffRole>("PrimaryVet")
  const assign = useClinicMutation({
    mutationFn: () => assignClinicStaffApi(clinicId, { vetEmail: vetEmail.trim(), role }),
    failure: "Không thể thêm nhân sự.",
    onSuccess: () => {
      toast.success("Đã thêm nhân sự vào phòng khám.")
      setVetEmail("")
    },
  })

  return (
    <form
      className="rounded-[26px] bg-white/90 p-4 ring-1 ring-po-border/80"
      onSubmit={(event) => {
        event.preventDefault()
        assign.mutate()
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-po-text">Thêm nhân sự</h3>
          <p className="mt-1 text-xs text-po-text-muted">Dùng email đăng nhập của bác sĩ, phụ tá hoặc thu ngân.</p>
        </div>
        <span className="grid size-10 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
          <UserPlus className="size-5" />
        </span>
      </div>

      <div className="mt-4 grid gap-3">
        <TextField label="Email nhân sự" type="email" value={vetEmail} onChange={(event) => setVetEmail(event.target.value)} />
        <SelectField label="Vai trò" value={role} onValueChange={(value) => setRole(value as AssignableStaffRole)} options={ASSIGNABLE_ROLES} />
      </div>

      <button
        type="submit"
        disabled={!vetEmail.trim() || assign.isPending}
        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:opacity-60 active:translate-y-0"
      >
        <UserPlus className="size-4" />
        {assign.isPending ? "Đang thêm..." : "Thêm nhân sự"}
      </button>
    </form>
  )
}
