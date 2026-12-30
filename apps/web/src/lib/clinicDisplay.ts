/** What the codes of the clinic API are called on the screen. */

import { PET_SPECIES } from "@/lib/petDisplay"

interface Choice {
  value: string
  label: string
}

const normalize = (code: string) => code.replace(/[\s_-]/g, "").toLowerCase()

const labelOf = (choices: Choice[], code?: string | null) =>
  choices.find((choice) => normalize(choice.value) === normalize(code ?? ""))?.label

export const APPOINTMENT_STATUSES: Choice[] = [
  { value: "Pending", label: "Chờ xác nhận" },
  { value: "Confirmed", label: "Đã xác nhận" },
  { value: "CheckedIn", label: "Đã check-in" },
  { value: "Completed", label: "Hoàn thành" },
  { value: "Cancelled", label: "Đã hủy" },
  { value: "Rejected", label: "Bị từ chối" },
  { value: "Expired", label: "Hết hạn" },
  { value: "NoShow", label: "Không đến" },
]

export const APPOINTMENT_TYPES: Choice[] = [
  { value: "Checkup", label: "Khám tổng quát" },
  { value: "Vaccination", label: "Tiêm phòng" },
  { value: "Surgery", label: "Phẫu thuật" },
  { value: "Emergency", label: "Cấp cứu" },
  { value: "Grooming", label: "Làm đẹp" },
  { value: "Followup", label: "Tái khám" },
]

const INVOICE_STATUSES: Choice[] = [
  { value: "Unpaid", label: "Chưa thu" },
  { value: "Paid", label: "Đã thanh toán" },
  { value: "Cancelled", label: "Đã hủy" },
]

const INVOICE_SOURCES: Choice[] = [
  { value: "Appointment", label: "Lịch hẹn" },
  { value: "Order", label: "Đơn hàng" },
  { value: "Retail", label: "Bán lẻ" },
  { value: "Mixed", label: "Tổng hợp" },
]

const PAYMENT_METHODS: Choice[] = [
  { value: "Cash", label: "Tiền mặt" },
  { value: "BankTransfer", label: "Chuyển khoản" },
  { value: "SePayBankTransfer", label: "QR SePay" },
]

const TRANSFER_STATUSES: Choice[] = [
  { value: "Matched", label: "Đã khớp" },
  { value: "Dismissed", label: "Đã bỏ qua" },
  { value: "Unmapped", label: "Chưa rõ hóa đơn" },
  { value: "PendingReview", label: "Chờ kiểm tra" },
  { value: "AmountMismatch", label: "Sai số tiền" },
  { value: "DirectionMismatch", label: "Không phải tiền vào" },
]

const CLINIC_STATUSES: Choice[] = [
  { value: "Pending", label: "Chờ duyệt" },
  { value: "Approved", label: "Đã duyệt" },
  { value: "Rejected", label: "Bị từ chối" },
  { value: "Suspended", label: "Tạm khóa" },
]

const EXAMINATION_STATUSES: Choice[] = [
  { value: "Draft", label: "Đang khám" },
  { value: "InProgress", label: "Đang khám" },
  { value: "Completed", label: "Hoàn tất" },
]

const STAFF_ROLES = [
  {
    value: "ClinicOwner",
    label: "Chủ phòng khám",
    duties: "Quản lý nhân sự, dịch vụ, hồ sơ phòng khám, thanh toán và toàn bộ vận hành.",
  },
  {
    value: "PrimaryVet",
    label: "Bác sĩ chính",
    duties: "Khám bệnh, ghi hồ sơ khám, chẩn đoán và kê đơn.",
  },
  {
    value: "Assistant",
    label: "Tiếp nhận/phụ tá",
    duties: "Tiếp nhận lịch hẹn, check-in, hỗ trợ điều phối và xem ngữ cảnh hồ sơ khám.",
  },
  {
    value: "Cashier",
    label: "Thu ngân",
    duties: "Thu tiền, tạo hóa đơn, bán tại quầy, xem kho và đối soát giao dịch.",
  },
]

/** The roles that the owner of a clinic may give away. */
export const ASSIGNABLE_ROLES = STAFF_ROLES.filter(({ value }) => value !== "ClinicOwner")

/** For comparing: "CheckedIn", "checked_in" and "checkedin" are the same status. */
export const appointmentStatusKey = normalize

export const appointmentStatusLabel = (status: string) => labelOf(APPOINTMENT_STATUSES, status) ?? status
export const appointmentTypeLabel = (type: string) => labelOf(APPOINTMENT_TYPES, type) ?? type
export const invoiceStatusLabel = (status: string) => labelOf(INVOICE_STATUSES, status) ?? status
export const invoiceSourceLabel = (source: string) => labelOf(INVOICE_SOURCES, source) ?? source
export const paymentMethodLabel = (method?: string | null) => labelOf(PAYMENT_METHODS, method) ?? "Không rõ"
export const transferStatusLabel = (status: string) => labelOf(TRANSFER_STATUSES, status) ?? status
/** Whether a transfer still waits for somebody to match or dismiss it. */
export const isOpenTransfer = ({ status }: { status: string }) => status !== "Matched" && status !== "Dismissed"
export const clinicStatusLabel = (status: string) => labelOf(CLINIC_STATUSES, status) ?? status
export const examinationStatusLabel = (status: string) => labelOf(EXAMINATION_STATUSES, status) ?? status
export const petSpeciesLabel = (species: string) => labelOf(PET_SPECIES, species) ?? species
export const staffRoleLabel = (role?: string | null) => labelOf(STAFF_ROLES, role) ?? role ?? "Chưa có vai trò"

export const staffRoleDescription = (role?: string | null) =>
  STAFF_ROLES.find(({ value }) => value === role)?.duties ?? "Vai trò này chưa có mô tả nhiệm vụ."

export function appointmentStatusVariant(status: string) {
  switch (normalize(status)) {
    case "pending":
      return "pending"
    case "confirmed":
    case "checkedin":
      return "confirmed"
    case "completed":
      return "completed"
    case "cancelled":
    case "rejected":
    case "noshow":
      return "cancelled"
    default:
      return "default"
  }
}
