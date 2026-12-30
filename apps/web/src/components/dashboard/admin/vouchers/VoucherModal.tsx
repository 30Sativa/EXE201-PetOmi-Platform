import { useState, type FormEvent } from "react"

import {
  createVoucherForm,
  toVoucherRequest,
  type VoucherForm,
} from "@/components/dashboard/admin/vouchers/voucherForm"
import { SelectField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { useCreateVoucher, useUpdateVoucher } from "@/hooks/useVoucherActions"
import { toDateTimeInputValue } from "@/lib/format"
import type { ChatSubscriptionVoucherResponse } from "@/types"

const DISCOUNT_TYPES = [
  { value: "Percent", label: "Phần trăm" },
  { value: "FixedAmount", label: "Số tiền" },
]

const earlier = (left: string, right: string) => (left && left < right ? left : right)

interface VoucherModalProps {
  /** Leave it out to create a voucher. */
  voucher?: ChatSubscriptionVoucherResponse
  onClose: () => void
}

export default function VoucherModal({ voucher, onClose }: VoucherModalProps) {
  const [saved] = useState(() => createVoucherForm(voucher))
  const [form, setForm] = useState(saved)
  const [now] = useState(() => toDateTimeInputValue(new Date()))
  const createVoucher = useCreateVoucher()
  const updateVoucher = useUpdateVoucher()
  const isSaving = createVoucher.isPending || updateVoucher.isPending
  const isPercent = form.discountType === "Percent"

  const change = (values: Partial<VoucherForm>) => setForm({ ...form, ...values })

  const save = (event: FormEvent) => {
    event.preventDefault()
    const request = toVoucherRequest(form, voucher)

    if (voucher) updateVoucher.mutate({ voucherId: voucher.voucherId, request }, { onSuccess: onClose })
    else createVoucher.mutate(request, { onSuccess: onClose })
  }

  return (
    <Modal
      title={voucher ? "Sửa voucher" : "Tạo voucher mới"}
      description="Voucher Premium"
      onClose={onClose}
      isBusy={isSaving}
      className="w-[min(768px,100%)]"
    >
      <form onSubmit={save} className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Mã voucher"
            required
            maxLength={40}
            placeholder="PETOMI20"
            value={form.code}
            onChange={(event) => change({ code: event.target.value.toUpperCase() })}
          />
          <TextField
            label="Tên"
            required
            maxLength={120}
            placeholder="Ưu đãi tháng này"
            value={form.name}
            onChange={(event) => change({ name: event.target.value })}
          />
        </div>
        <TextField
          label="Mô tả nội bộ"
          maxLength={300}
          placeholder="Ghi chú cho admin"
          value={form.description}
          onChange={(event) => change({ description: event.target.value })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Kiểu giảm"
            value={form.discountType}
            options={DISCOUNT_TYPES}
            onValueChange={(value) => change({ discountType: value === "Percent" ? "Percent" : "FixedAmount" })}
          />
          <TextField
            label={isPercent ? "Giảm (%)" : "Giảm (VND)"}
            type="number"
            required
            min="1"
            max={isPercent ? 90 : undefined}
            value={form.discountValue}
            onChange={(event) => change({ discountValue: event.target.value })}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField
            label="Giảm tối đa"
            type="number"
            min="0"
            placeholder="Không giới hạn"
            value={form.maxDiscountAmount}
            onChange={(event) => change({ maxDiscountAmount: event.target.value })}
          />
          <TextField
            label="Đơn tối thiểu"
            type="number"
            min="0"
            value={form.minOrderAmount}
            onChange={(event) => change({ minOrderAmount: event.target.value })}
          />
          <TextField
            label="Lượt dùng"
            type="number"
            min="1"
            placeholder="Không giới hạn"
            value={form.usageLimit}
            onChange={(event) => change({ usageLimit: event.target.value })}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Bắt đầu"
            type="datetime-local"
            min={earlier(saved.startsAt, now)}
            value={form.startsAt}
            onChange={(event) => change({ startsAt: event.target.value })}
          />
          <TextField
            label="Hết hạn"
            type="datetime-local"
            min={earlier(saved.expiresAt, form.startsAt > now ? form.startsAt : now)}
            value={form.expiresAt}
            disabled={form.neverExpires}
            onChange={(event) => change({ expiresAt: event.target.value })}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <CheckField
            label="Không bao giờ hết hạn"
            isChecked={form.neverExpires}
            onChange={(neverExpires) => change({ neverExpires, expiresAt: neverExpires ? "" : form.expiresAt })}
          />
          <CheckField label="Đang bật voucher" isChecked={form.isActive} onChange={(isActive) => change({ isActive })} />
        </div>

        <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="inline-flex h-11 items-center justify-center rounded-full border border-po-border bg-white px-5 text-sm font-extrabold text-po-text-muted disabled:opacity-60"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex h-11 items-center justify-center rounded-full bg-po-primary px-5 text-sm font-extrabold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
          >
            {isSaving ? "Đang lưu..." : voucher ? "Lưu voucher" : "Tạo voucher"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function CheckField({ label, isChecked, onChange }: {
  label: string
  isChecked: boolean
  onChange: (isChecked: boolean) => void
}) {
  return (
    <label className="flex items-center gap-2 rounded-2xl bg-po-surface-muted/45 px-3 py-3 text-sm font-bold text-po-text ring-1 ring-po-border/70">
      <input
        type="checkbox"
        checked={isChecked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-po-primary"
      />
      {label}
    </label>
  )
}
