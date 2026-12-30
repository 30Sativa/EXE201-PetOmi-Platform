import { parseDate, toDateTimeInputValue } from "@/lib/format"
import type { ChatSubscriptionVoucherRequest, ChatSubscriptionVoucherResponse } from "@/types"

export interface VoucherForm {
  code: string
  name: string
  description: string
  discountType: ChatSubscriptionVoucherRequest["discountType"]
  discountValue: string
  maxDiscountAmount: string
  minOrderAmount: string
  usageLimit: string
  startsAt: string
  expiresAt: string
  neverExpires: boolean
  isActive: boolean
}

function toInput(value?: string | null) {
  const date = parseDate(value)
  return date ? toDateTimeInputValue(date) : ""
}

const toText = (value?: number | null) => (value ? String(value) : "")

export const createVoucherForm = (voucher?: ChatSubscriptionVoucherResponse): VoucherForm => ({
  code: voucher?.code ?? "",
  name: voucher?.name ?? "",
  description: voucher?.description ?? "",
  discountType: voucher?.discountType ?? "Percent",
  discountValue: toText(voucher?.discountValue),
  maxDiscountAmount: toText(voucher?.maxDiscountAmount),
  minOrderAmount: String(voucher?.minOrderAmount ?? 0),
  usageLimit: toText(voucher?.usageLimit),
  startsAt: toInput(voucher?.startsAt),
  expiresAt: toInput(voucher?.expiresAt),
  neverExpires: voucher ? !voucher.expiresAt : false,
  isActive: voucher?.isActive ?? true,
})

/**
 * The field has no seconds. A date that was not touched goes back exactly as it came, otherwise the API would take
 * it for a new date in the past and refuse it.
 */
function toRequestDate(input: string, savedDate?: string | null) {
  if (!input) return null
  return savedDate && input === toInput(savedDate) ? savedDate : new Date(input).toISOString()
}

export const toVoucherRequest = (
  form: VoucherForm,
  voucher?: ChatSubscriptionVoucherResponse,
): ChatSubscriptionVoucherRequest => ({
  code: form.code.trim().toUpperCase(),
  name: form.name.trim(),
  description: form.description.trim() || null,
  discountType: form.discountType,
  discountValue: Number(form.discountValue),
  maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
  minOrderAmount: Number(form.minOrderAmount),
  usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
  startsAt: toRequestDate(form.startsAt, voucher?.startsAt),
  expiresAt: form.neverExpires ? null : toRequestDate(form.expiresAt, voucher?.expiresAt),
  isActive: form.isActive,
})
