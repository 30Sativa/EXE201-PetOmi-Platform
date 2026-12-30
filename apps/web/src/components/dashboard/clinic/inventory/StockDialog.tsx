import { useState } from "react"
import { toast } from "sonner"

import DialogActions from "@/components/dashboard/clinic/DialogActions"
import { TextAreaField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { parseWholeNumber } from "@/lib/parseInput"
import { stockInApi, stockOutApi } from "@/services/clinic.service"
import type { InventoryItemResponse } from "@/types"

interface StockDialogProps {
  item: InventoryItemResponse
  direction: "stock-in" | "stock-out"
  onClose: () => void
}

export default function StockDialog({ item, direction, onClose }: StockDialogProps) {
  const { clinicId } = useCurrentClinic()
  const [amountText, setAmountText] = useState("1")
  const [note, setNote] = useState("")
  const [error, setError] = useState<string>()
  const send = direction === "stock-in" ? stockInApi : stockOutApi

  const mutation = useClinicMutation({
    mutationFn: (amount: number) => send(clinicId, item.itemId, { amount, note: note.trim() || null }),
    failure: "Không thể cập nhật tồn kho.",
    onSuccess: () => {
      toast.success("Đã cập nhật tồn kho.")
      onClose()
    },
  })

  const submit = () => {
    const amount = parseWholeNumber(amountText)
    if (!amount) return setError("Nhập số lượng từ 1.")
    if (direction === "stock-out" && amount > item.quantity) return setError(`Chỉ còn ${item.quantity}.`)
    setError(undefined)
    mutation.mutate(amount)
  }

  return (
    <Modal
      title={direction === "stock-in" ? "Nhập kho" : "Xuất kho"}
      description={`${item.itemName} · tồn hiện tại ${item.quantity}${item.unit ? ` ${item.unit}` : ""}`}
      isBusy={mutation.isPending}
      onClose={onClose}
      className="w-[min(440px,100%)]"
    >
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <TextField label="Số lượng" inputMode="numeric" value={amountText} error={error} onChange={(event) => setAmountText(event.target.value)} />
        <TextAreaField label="Ghi chú" value={note} onChange={(event) => setNote(event.target.value)} />
        <DialogActions submitLabel="Xác nhận" busyLabel="Đang lưu..." isBusy={mutation.isPending} onCancel={onClose} />
      </form>
    </Modal>
  )
}
