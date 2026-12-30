import type { InvoiceItemResponse } from "@/types"

/** Lines that would be given away: the service or the medicine has no price yet. */
export default function UnpricedItems({ items }: { items: InvoiceItemResponse[] }) {
  return items
    .filter((item) => item.unitPrice === 0)
    .map((item) => (
      <p key={item.id} className="rounded-2xl bg-po-warning-soft px-3 py-2 text-xs font-semibold text-po-warning">
        "{item.description}" chưa có đơn giá. Vui lòng kiểm tra trước khi thu tiền.
      </p>
    ))
}
