import type { ClinicListItemResponse } from "@/types"

const STATUSES: Record<string, { label: string; variant: "success" | "danger" | "warning" }> = {
  Pending: { label: "Chờ duyệt", variant: "warning" },
  Approved: { label: "Đã duyệt", variant: "success" },
  Rejected: { label: "Từ chối", variant: "danger" },
}

/** The label and the colour of a status, as `StatusBadge` takes them. */
export const describeClinicStatus = (status: string) => STATUSES[status] ?? STATUSES.Pending

export const hasLicenseFile = (clinic: ClinicListItemResponse) =>
  Boolean(clinic.hasLicenseFile || clinic.licenseImageUrl)
