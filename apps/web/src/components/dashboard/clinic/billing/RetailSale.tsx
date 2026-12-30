import { PackageSearch, Plus, ShoppingCart, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import QueryState from "@/components/dashboard/clinic/QueryState"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import EmptyState from "@/components/ui/EmptyState"
import { SelectField, TextField } from "@/components/ui/fields"
import { useInvoiceOfOrder } from "@/hooks/useBillingQueries"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic, useInventory } from "@/hooks/useClinicQueries"
import { getErrorMessage } from "@/lib/apiError"
import { formatCurrency } from "@/lib/format"
import { parseWholeNumber } from "@/lib/parseInput"
import { autoComposeInvoiceApi, createOrderApi } from "@/services/clinic-billing.service"

import CheckoutCard from "./CheckoutCard"
import InvoiceCard from "./InvoiceCard"

interface CartItem {
  itemId: string
  name: string
  quantity: number
  unitPrice: number
}

interface RetailSaleProps {
  /** The order whose invoice is open. */
  orderId: string | null
  onOpen: (orderId: string) => void
}

export default function RetailSale({ orderId, onOpen }: RetailSaleProps) {
  const { clinicId } = useCurrentClinic()
  const inventory = useInventory()
  const [chosenId, setChosenId] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [quantityError, setQuantityError] = useState<string>()
  const [cart, setCart] = useState<CartItem[]>([])
  const [discount, setDiscount] = useState("")
  const [discountError, setDiscountError] = useState<string>()
  const [itemToRemove, setItemToRemove] = useState<CartItem | null>(null)
  /** Order of this cart that has no invoice yet, because making it failed. */
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null)

  const items = inventory.data ?? []
  const stockOf = (itemId: string) => items.find((item) => item.itemId === itemId)?.quantity ?? 0
  const subtotal = cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const discountAmount = discount.trim() ? parseWholeNumber(discount) : 0

  const changeCart = (next: CartItem[]) => {
    setCart(next)
    setPendingOrderId(null)
  }

  const createInvoice = useClinicMutation({
    mutationFn: async (acceptedDiscount: number) => {
      const id = pendingOrderId ?? (await createOrderApi({
        clinicId,
        orderType: "Retail",
        notes: "Bán hàng tại quầy",
        confirmImmediately: true,
        items: cart.map((item) => ({
          inventoryItemId: item.itemId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          description: item.name,
          sourceType: "Retail",
        })),
      })).orderId
      setPendingOrderId(id)

      await autoComposeInvoiceApi(clinicId, {
        orderId: id,
        discountAmount: acceptedDiscount,
        notes: "Auto-compose từ đơn bán hàng tại quầy",
        includeService: false,
        includePrescriptions: false,
        includeOrderItems: true,
      })
      return id
    },
    failure: "Không thể tạo hóa đơn bán hàng.",
    onSuccess: (id) => {
      toast.success("Đã tạo hóa đơn bán hàng tại quầy.")
      changeCart([])
      setDiscount("")
      onOpen(id)
    },
  })

  const addItem = () => {
    const item = items.find(({ itemId }) => itemId === chosenId)
    const count = parseWholeNumber(quantity)
    if (!item) return
    if (!count) return setQuantityError("Nhập số lượng từ 1.")

    const inCart = cart.find(({ itemId }) => itemId === chosenId)
    const wanted = count + (inCart?.quantity ?? 0)
    if (wanted > item.quantity) return setQuantityError(`Tồn kho không đủ. Hiện còn ${item.quantity}.`)

    const line = { itemId: item.itemId, name: item.itemName, quantity: wanted, unitPrice: item.unitPrice ?? 0 }
    changeCart(inCart ? cart.map((other) => (other === inCart ? line : other)) : [...cart, line])
    setQuantity("1")
    setQuantityError(undefined)
  }

  const submit = () => {
    const error = discountAmount === null
      ? "Nhập số tiền, ví dụ 20.000."
      : discountAmount > subtotal ? "Không được lớn hơn tiền hàng." : undefined
    setDiscountError(error)
    if (discountAmount !== null && !error) createInvoice.mutate(discountAmount)
  }

  return (
    <CheckoutCard icon={ShoppingCart} title="Bán hàng tại quầy" description="Thuốc, thức ăn hoặc phụ kiện không cần khám.">
      <form
        className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_150px_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          addItem()
        }}
      >
        <SelectField
          label="Mặt hàng trong kho"
          value={chosenId}
          onValueChange={setChosenId}
          disabled={inventory.isPending}
          error={inventory.isLoadingError ? getErrorMessage(inventory.error, "Chưa tải được kho.") : undefined}
          placeholder="Chọn thuốc / thức ăn / phụ kiện"
          options={items
            .filter((item) => item.quantity > 0)
            .map((item) => ({ value: item.itemId, label: `${item.itemName} · tồn ${item.quantity} · ${formatCurrency(item.unitPrice)}` }))}
        />
        <TextField
          label="Số lượng"
          inputMode="numeric"
          value={quantity}
          error={quantityError}
          onChange={(event) => setQuantity(event.target.value)}
        />
        <button
          type="submit"
          disabled={!chosenId}
          className="mt-6.5 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:opacity-60 active:translate-y-0"
        >
          <Plus className="size-4" />
          Thêm
        </button>
      </form>

      <div className="mt-4 grid gap-3 rounded-2xl bg-white p-4 ring-1 ring-po-border/70">
        {cart.length === 0 ? (
          <EmptyState icon={PackageSearch} title="Chưa có mặt hàng" description="Chọn mặt hàng trong kho để tạo đơn bán hàng tại quầy." className="py-8" />
        ) : (
          cart.map((item) => (
            <div key={item.itemId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-po-surface-muted px-4 py-3">
              <div>
                <p className="text-sm font-bold text-po-text">{item.name}</p>
                <p className="text-xs text-po-text-muted">
                  Tồn {stockOf(item.itemId)} · {item.quantity} x {formatCurrency(item.unitPrice)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm font-extrabold text-po-text">{formatCurrency(item.quantity * item.unitPrice)}</p>
                <button
                  type="button"
                  aria-label={`Xóa ${item.name}`}
                  onClick={() => setItemToRemove(item)}
                  className="rounded-full p-2 text-po-danger transition hover:bg-po-danger-soft"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form
        className="mt-4 grid items-start gap-3 md:grid-cols-[180px_1fr_auto]"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <TextField
          label="Giảm giá"
          inputMode="numeric"
          placeholder="0"
          value={discount}
          error={discountError}
          onChange={(event) => setDiscount(event.target.value)}
        />
        <div className="rounded-2xl bg-white px-4 py-2.5 ring-1 ring-po-border/70">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-po-text-subtle">Tạm tính</p>
          <p className="mt-0.5 text-lg font-extrabold text-po-text">{formatCurrency(Math.max(0, subtotal - (discountAmount ?? 0)))}</p>
        </div>
        <button
          type="submit"
          disabled={cart.length === 0 || createInvoice.isPending}
          className="mt-6.5 inline-flex h-10 items-center justify-center rounded-full bg-po-success px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-success/90 disabled:opacity-60 active:translate-y-0"
        >
          {createInvoice.isPending ? "Đang tạo..." : "Tạo hóa đơn"}
        </button>
      </form>

      {orderId ? <OrderInvoice key={orderId} orderId={orderId} /> : null}
      {itemToRemove ? (
        <ConfirmDialog
          isOpen
          onClose={() => setItemToRemove(null)}
          onConfirm={() => {
            changeCart(cart.filter((item) => item.itemId !== itemToRemove.itemId))
            setItemToRemove(null)
          }}
          title="Xóa mặt hàng khỏi giỏ"
          description={`Xóa ${itemToRemove.name} khỏi giỏ bán hàng tại quầy?`}
          confirmLabel="Xóa khỏi giỏ"
          variant="danger"
        />
      ) : null}
    </CheckoutCard>
  )
}

function OrderInvoice({ orderId }: { orderId: string }) {
  const invoiceQuery = useInvoiceOfOrder(orderId)

  return (
    <div className="mt-4 rounded-2xl bg-white p-4 ring-1 ring-po-border/70">
      <QueryState query={invoiceQuery} errorTitle="Chưa tải được hóa đơn">
        {(invoice) =>
          invoice ? (
            <InvoiceCard key={invoice.id} invoice={invoice} />
          ) : (
            <p className="text-sm font-semibold text-po-text-muted">
              Hóa đơn của đơn này đã hủy. Thêm lại mặt hàng để lập hóa đơn mới.
            </p>
          )
        }
      </QueryState>
    </div>
  )
}
