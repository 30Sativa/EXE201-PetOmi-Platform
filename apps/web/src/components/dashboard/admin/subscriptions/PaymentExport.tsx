import { useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { Download, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { TextField } from "@/components/ui/fields"
import { getErrorMessage } from "@/lib/apiError"
import { exportAdminPremiumPaymentsApi } from "@/services/chat-subscription.service"

function download(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const link = document.createElement("a")

  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Some browsers read the address only after the click has been handled.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function PaymentExport() {
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")

  const exportPayments = useMutation({
    mutationFn: () => exportAdminPremiumPaymentsApi({ fromDate, toDate }),
    onSuccess: (file) => {
      const range = fromDate || toDate ? `${fromDate || "tu-dau"}-${toDate || "den-nay"}` : "toan-bo"
      download(file, `PetOmi_AI_Premium_${range}.xlsx`)
      toast.success("Đã xuất danh sách giao dịch AI Premium.")
    },
    onError: (error) => toast.error(getErrorMessage(error, "Không thể xuất file Excel. Vui lòng thử lại.")),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (fromDate && toDate && fromDate > toDate) toast.error("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.")
    else exportPayments.mutate()
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="mt-4 flex flex-col gap-3 rounded-[20px] border border-po-border bg-po-surface-muted/30 p-4 xl:flex-row xl:items-end xl:justify-between"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label="Từ ngày"
          type="date"
          value={fromDate}
          max={toDate || undefined}
          onChange={(event) => setFromDate(event.target.value)}
        />
        <TextField
          label="Đến ngày"
          type="date"
          value={toDate}
          min={fromDate || undefined}
          onChange={(event) => setToDate(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <p className="text-xs font-semibold leading-5 text-po-text-muted">
          Để trống để xuất toàn bộ giao dịch Premium đã thanh toán, gồm cả voucher 0đ.
        </p>
        <button
          type="submit"
          disabled={exportPayments.isPending}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#14372f] px-4 text-sm font-extrabold text-white transition hover:bg-[#1c4a40] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {exportPayments.isPending ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          {exportPayments.isPending ? "Đang xuất..." : "Xuất Excel"}
        </button>
      </div>
    </form>
  )
}
