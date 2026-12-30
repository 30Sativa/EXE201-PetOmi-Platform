import { customerCode } from "@/components/dashboard/admin/customerName"

interface Owner {
  ownerName?: string | null
  ownerEmail?: string | null
  ownerUserId?: string | null
}

export const nameOfOwner = ({ ownerName, ownerEmail, ownerUserId }: Owner) =>
  ownerName?.trim() ||
  ownerEmail?.split("@")[0] ||
  (ownerUserId ? customerCode(ownerUserId) : "Khách hàng")

const STATUSES: Record<string, { label: string; variant: "success" | "warning" | "danger" }> = {
  active: { label: "Đang hoạt động", variant: "success" },
  paid: { label: "Đã thanh toán", variant: "success" },
  pending: { label: "Chờ xử lý", variant: "warning" },
  expired: { label: "Hết hạn", variant: "danger" },
  cancelled: { label: "Đã hủy", variant: "danger" },
}

/** The label and the colour of a status, as `StatusBadge` takes them. */
export const describePremiumStatus = (status: string) =>
  STATUSES[status.toLowerCase()] ?? { label: status, variant: "default" as const }
