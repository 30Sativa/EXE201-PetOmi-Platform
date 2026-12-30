import { PackagePlus, Plus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { TextField } from "@/components/ui/fields"
import ImageUploadField from "@/components/ui/ImageUploadField"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { parseWholeNumber } from "@/lib/parseInput"
import { addInventoryItemApi } from "@/services/clinic.service"
import type { AddInventoryItemRequest } from "@/types"

const newItem = {
  itemName: "",
  unit: "",
  quantity: "0",
  lowStockThreshold: "10",
  unitPrice: "",
  expiryDate: "",
  imageUrl: "",
  imageCloudinaryPublicId: "",
}

export default function AddItemForm() {
  const { clinicId } = useCurrentClinic()
  const [item, setItem] = useState(newItem)
  const [errors, setErrors] = useState<{ quantity?: string; lowStockThreshold?: string; unitPrice?: string }>({})
  const [isUploading, setIsUploading] = useState(false)
  const add = useClinicMutation({
    mutationFn: (request: AddInventoryItemRequest) => addInventoryItemApi(clinicId, request),
    failure: "Không thể thêm mặt hàng.",
    onSuccess: () => {
      toast.success("Đã thêm mặt hàng.")
      setItem(newItem)
    },
  })
  const isBusy = add.isPending || isUploading

  const submit = () => {
    const quantity = parseWholeNumber(item.quantity)
    const lowStockThreshold = parseWholeNumber(item.lowStockThreshold)
    const unitPrice = parseWholeNumber(item.unitPrice)
    const isPriceUnclear = unitPrice === null && item.unitPrice.trim() !== ""
    setErrors({
      quantity: quantity === null ? "Nhập số từ 0." : undefined,
      lowStockThreshold: lowStockThreshold === null ? "Nhập số từ 0." : undefined,
      unitPrice: isPriceUnclear ? "Nhập giá, ví dụ 50.000." : undefined,
    })
    if (quantity === null || lowStockThreshold === null || isPriceUnclear) return

    add.mutate({
      itemName: item.itemName.trim(),
      unit: item.unit.trim() || null,
      quantity,
      lowStockThreshold,
      unitPrice,
      expiryDate: item.expiryDate || null,
      imageUrl: item.imageUrl || null,
      imageCloudinaryPublicId: item.imageCloudinaryPublicId || null,
    })
  }

  const field = (name: keyof typeof newItem) => ({
    value: item[name],
    onChange: (event: { target: { value: string } }) => setItem({ ...item, [name]: event.target.value }),
  })

  return (
    <form
      className="rounded-[26px] bg-white/90 p-4 ring-1 ring-po-border/80"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-po-text">Thêm mặt hàng</h3>
          <p className="mt-1 text-xs text-po-text-muted">Dùng cho toa thuốc và hóa đơn bán lẻ.</p>
        </div>
        <span className="grid size-10 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
          <PackagePlus className="size-5" />
        </span>
      </div>

      <div className="mt-4 grid gap-3">
        <TextField label="Tên mặt hàng" {...field("itemName")} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Đơn vị" {...field("unit")} />
          <TextField label="Tồn đầu" inputMode="numeric" error={errors.quantity} {...field("quantity")} />
          <TextField label="Ngưỡng cảnh báo" inputMode="numeric" error={errors.lowStockThreshold} {...field("lowStockThreshold")} />
          <TextField label="Đơn giá" inputMode="numeric" error={errors.unitPrice} {...field("unitPrice")} />
        </div>
        <TextField label="Hạn dùng" type="date" {...field("expiryDate")} />
        <ImageUploadField
          label="Ảnh sản phẩm"
          value={item.imageUrl}
          onChange={(url) =>
            setItem((current) => ({ ...current, imageUrl: url, imageCloudinaryPublicId: url ? current.imageCloudinaryPublicId : "" }))
          }
          onUploadComplete={(result) => setItem((current) => ({ ...current, imageCloudinaryPublicId: result.publicId }))}
          imageType="inventory_item"
          resourceId={clinicId}
          previewClassName="h-20 w-20 rounded-2xl border border-po-border object-cover"
          disabled={isBusy}
          onUploadStateChange={setIsUploading}
        />
      </div>

      <button
        type="submit"
        disabled={!item.itemName.trim() || isBusy}
        className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:opacity-60 active:translate-y-0"
      >
        <Plus className="size-4" />
        {add.isPending ? "Đang thêm..." : "Thêm mặt hàng"}
      </button>
    </form>
  )
}
