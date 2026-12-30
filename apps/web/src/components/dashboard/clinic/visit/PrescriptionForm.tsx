import { Plus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { SelectField, TextAreaField, TextField } from "@/components/ui/fields"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic, useInventory } from "@/hooks/useClinicQueries"
import { parseWholeNumber } from "@/lib/parseInput"
import { addPrescriptionApi } from "@/services/clinic-visit.service"

const newMedicine = { medicationName: "", dosage: "", frequency: "", durationDays: "3", instructions: "", inventoryItemId: "" }

export default function PrescriptionForm({ examinationId }: { examinationId: string }) {
  const { clinicId } = useCurrentClinic()
  const inventory = useInventory()
  const [medicine, setMedicine] = useState(newMedicine)
  const [daysError, setDaysError] = useState<string>()
  const add = useClinicMutation({
    mutationFn: (durationDays: number) =>
      addPrescriptionApi(clinicId, examinationId, {
        medicationName: medicine.medicationName.trim(),
        dosage: medicine.dosage.trim(),
        frequency: medicine.frequency.trim(),
        durationDays,
        instructions: medicine.instructions.trim() || null,
        inventoryItemId: medicine.inventoryItemId || null,
      }),
    failure: "Không thể thêm thuốc.",
    onSuccess: () => {
      toast.success("Đã thêm thuốc vào toa.")
      setMedicine(newMedicine)
    },
  })

  const field = (name: keyof typeof newMedicine) => ({
    value: medicine[name],
    onChange: (event: { target: { value: string } }) => setMedicine({ ...medicine, [name]: event.target.value }),
  })

  return (
    <form
      className="grid gap-3 rounded-2xl bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70"
      onSubmit={(event) => {
        event.preventDefault()
        const durationDays = parseWholeNumber(medicine.durationDays)
        setDaysError(durationDays ? undefined : "Nhập số ngày từ 1.")
        if (durationDays) add.mutate(durationDays)
      }}
    >
      <TextField label="Tên thuốc" {...field("medicationName")} />
      <div className="grid gap-3 md:grid-cols-3">
        <TextField label="Liều dùng" {...field("dosage")} />
        <TextField label="Tần suất" {...field("frequency")} />
        <TextField label="Số ngày" inputMode="numeric" error={daysError} {...field("durationDays")} />
      </div>
      <SelectField
        label="Liên kết kho"
        value={medicine.inventoryItemId}
        onValueChange={(inventoryItemId) => setMedicine({ ...medicine, inventoryItemId })}
        placeholder="Không liên kết kho"
        hint={inventory.isLoadingError ? "Chưa tải được kho nên chưa thể liên kết." : undefined}
        options={(inventory.data ?? []).map((item) => ({ value: item.itemId, label: `${item.itemName} · tồn ${item.quantity}` }))}
      />
      <TextAreaField label="Hướng dẫn" {...field("instructions")} />
      <button
        type="submit"
        disabled={add.isPending || ![medicine.medicationName, medicine.dosage, medicine.frequency].every((value) => value.trim())}
        className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
      >
        <Plus className="size-4" />
        Thêm thuốc
      </button>
    </form>
  )
}
