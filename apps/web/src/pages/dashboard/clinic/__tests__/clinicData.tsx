import type { ReactNode } from "react"
import { Route, Routes } from "react-router-dom"

import { RequireClinicPermission } from "@/components/guards/RequireClinicPermission"
import type { ClinicPermission } from "@/lib/clinicPermissions"
import { renderPage } from "@/test/renderPage"
import type { AppointmentListItemResponse, ClinicPublicResponse, InvoiceResponse, MyClinicResponse } from "@/types"

/** What the API gives each role; see ClinicRolePermissions there. */
const PERMISSIONS = {
  ClinicOwner: [
    "clinic:manage-staff", "clinic:edit-info", "appointment:manage", "appointment:view", "medical-record:write",
    "medical-record:read", "inventory:view", "inventory:manage", "invoice:view", "invoice:manage", "order:manage",
    "payment:reconcile", "payment:configure",
  ],
  PrimaryVet: ["appointment:manage", "appointment:view", "medical-record:write", "medical-record:read"],
  Assistant: ["appointment:manage", "appointment:view", "medical-record:read"],
  Cashier: ["appointment:view", "inventory:view", "invoice:view", "invoice:manage", "order:manage", "payment:reconcile"],
}

export const clinicOf = (role: keyof typeof PERMISSIONS) =>
  ({
    clinicId: "c1",
    clinicName: "PetCare",
    address: "2 Lê Lợi",
    phone: "0909000111",
    email: "care@petomi.test",
    logoUrl: null,
    logoCloudinaryPublicId: null,
    status: "Approved",
    vetClinicId: "staff-1",
    clinicRoleName: role,
    clinicPermissions: PERMISSIONS[role],
  }) as MyClinicResponse

export const publicProfile = (changes: Partial<ClinicPublicResponse> = {}): ClinicPublicResponse => ({
  clinicId: "c1",
  clinicName: "PetCare",
  address: "2 Lê Lợi",
  phone: "0909000111",
  email: "care@petomi.test",
  logoUrl: null,
  description: null,
  openingHours: null,
  services: [],
  ...changes,
})

export const appointment = (changes: Partial<AppointmentListItemResponse> = {}): AppointmentListItemResponse => ({
  appointmentId: "a1",
  clinicId: "c1",
  serviceId: null,
  petId: "mochi-0001",
  vetClinicId: null,
  appointmentDate: "2026-12-30",
  startTime: "09:00:00",
  endTime: "09:30:00",
  appointmentType: "Checkup",
  status: "Pending",
  isWalkIn: false,
  createdAt: "2026-12-29T02:00:00Z",
  ...changes,
})

export const invoice = (changes: Partial<InvoiceResponse> = {}): InvoiceResponse => ({
  id: "i1",
  appointmentId: "a1",
  orderId: null,
  examinationId: null,
  clinicId: "c1",
  invoiceSource: "Appointment",
  invoiceCode: "INV-1",
  totalAmount: 250_000,
  discountAmount: 0,
  finalAmount: 250_000,
  status: "Unpaid",
  paymentProvider: "Manual",
  paymentReference: null,
  qrCodeUrl: null,
  bankAccountNo: null,
  bankCode: null,
  paidAmount: null,
  overpaidAmount: 0,
  paymentWebhookAt: null,
  paymentMethod: null,
  cancellationReason: null,
  cancelledByUserId: null,
  cancelledAt: null,
  requiresManualRefund: false,
  refundNote: null,
  refundConfirmedByUserId: null,
  refundConfirmedAt: null,
  notes: null,
  paidAt: null,
  createdAt: "2026-12-30T02:00:00Z",
  warnings: [],
  items: [],
  ...changes,
})

/** Renders a page below the guard of its route, which loads the clinic first. */
export function renderClinicPage(page: ReactNode, permission: ClinicPermission, { route = "/", at = "/" } = {}) {
  return renderPage(
    <Routes>
      <Route element={<RequireClinicPermission permission={permission} />}>
        <Route path={route} element={page} />
      </Route>
    </Routes>,
    at,
  )
}
