import type { MyClinicResponse } from "@/types"

/** The permissions a page asks for. The API knows more of them. */
export const CLINIC_PERMISSIONS = {
  MANAGE_STAFF: "clinic:manage-staff",
  EDIT_INFO: "clinic:edit-info",
  VIEW_APPOINTMENTS: "appointment:view",
  WRITE_MEDICAL_RECORD: "medical-record:write",
  VIEW_INVENTORY: "inventory:view",
  MANAGE_INVENTORY: "inventory:manage",
  VIEW_INVOICE: "invoice:view",
  MANAGE_INVOICE: "invoice:manage",
  RECONCILE_PAYMENT: "payment:reconcile",
  CONFIGURE_PAYMENT: "payment:configure",
} as const

export type ClinicPermission =
  (typeof CLINIC_PERMISSIONS)[keyof typeof CLINIC_PERMISSIONS]

export function hasClinicPermission(
  clinic: Pick<MyClinicResponse, "clinicPermissions"> | null | undefined,
  permission: ClinicPermission,
) {
  return Boolean(clinic?.clinicPermissions?.includes(permission))
}

export function hasAnyClinicPermission(
  clinic: Pick<MyClinicResponse, "clinicPermissions"> | null | undefined,
  permissions: ClinicPermission[],
) {
  if (permissions.length === 0) return true
  return permissions.some((permission) => hasClinicPermission(clinic, permission))
}
