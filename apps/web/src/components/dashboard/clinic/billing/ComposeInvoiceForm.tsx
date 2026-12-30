import { Receipt } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { TextField } from "@/components/ui/fields"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { parseWholeNumber } from "@/lib/parseInput"
import { autoComposeInvoiceApi } from "@/services/clinic-billing.service"

interface ComposeInvoiceFormProps {
  appointmentId: string
  /** Kept with the invoice, to see where it was made. */
  notes: string
}

/** Makes the invoice of an appointment from its service and its prescriptions. */
export default function ComposeInvoiceForm({ appointmentId, notes }: ComposeInvoiceFormProps) {
  const { clinicId } = useCurrentClinic()
  const [discount, setDiscount] = useState("")
  const [error, setError] = useState<string>()
  const compose = useClinicMutation({
    mutationFn: (discountAmount: number) =>
      autoComposeInvoiceApi(clinicId, { appointmentId, discountAmount, notes, includeService: true, includePrescriptions: true }),
    failure: "Không thể tạo hóa đơn.",
    onSuccess: () => toast.success("Đã tạo hóa đơn từ lịch hẹn."),
  })

  return (
    <form
      className="flex flex-wrap items-end justify-between gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const discountAmount = discount.trim() ? parseWholeNumber(discount) : 0
        setError(discountAmount === null ? "Nhập số tiền, ví dụ 20.000." : undefined)
        if (discountAmount !== null) compose.mutate(discountAmount)
      }}
    >
      <div>
        <p className="text-sm font-bold text-po-text">Chưa có hóa đơn</p>
        <p className="mt-1 text-xs text-po-text-muted">Tạo nhanh từ dịch vụ và toa thuốc của buổi khám.</p>
      </div>
      <div className="flex flex-wrap items-start gap-3">
        <TextField
          label="Giảm giá"
          inputMode="numeric"
          placeholder="0"
          className="w-40"
          value={discount}
          error={error}
          onChange={(event) => setDiscount(event.target.value)}
        />
        <button
          type="submit"
          disabled={compose.isPending}
          className="mt-6.5 inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
        >
          <Receipt className="size-4" />
          {compose.isPending ? "Đang tạo..." : "Tạo hóa đơn"}
        </button>
      </div>
    </form>
  )
}
