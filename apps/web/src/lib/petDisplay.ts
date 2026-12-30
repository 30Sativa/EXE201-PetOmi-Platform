import type { PetHealthShareScope } from "@/types"

/** The choices of the owner's forms, and with the same words what is shown afterwards. */

interface Choice {
  value: string
  label: string
}

export const PET_SPECIES: Choice[] = [
  { value: "Dog", label: "Chó" },
  { value: "Cat", label: "Mèo" },
]

export const PET_GENDERS: Choice[] = [
  { value: "Male", label: "Đực" },
  { value: "Female", label: "Cái" },
  { value: "Unknown", label: "Không rõ" },
]

export const NEUTERED_CHOICES: Choice[] = [
  { value: "Yes", label: "Đã triệt sản" },
  { value: "No", label: "Chưa triệt sản" },
  { value: "Unknown", label: "Không rõ" },
]

export const MEDICAL_RECORD_TYPES: Choice[] = [
  { value: "Vaccine", label: "Tiêm phòng" },
  { value: "Visit", label: "Khám bệnh" },
  { value: "Medication", label: "Dùng thuốc" },
  { value: "Surgery", label: "Phẫu thuật" },
  { value: "Allergy", label: "Dị ứng" },
  { value: "Illness", label: "Bệnh lý" },
]

/** What an owner can create. The API also sends reminders of type "AbandonedUpgrade". */
export const REMINDER_TYPES: Choice[] = [
  { value: "Vaccine", label: "Tiêm phòng" },
  { value: "Medication", label: "Thuốc" },
  { value: "FollowUp", label: "Tái khám" },
  { value: "Deworming", label: "Tẩy giun" },
  { value: "Grooming", label: "Vệ sinh" },
  { value: "WeightTracking", label: "Cân nặng" },
  { value: "Custom", label: "Tùy chỉnh" },
]

const REMINDER_STATUSES: Choice[] = [
  { value: "Pending", label: "Đang chờ" },
  { value: "Sent", label: "Đã gửi" },
  { value: "Dismissed", label: "Đã bỏ qua" },
  { value: "Cancelled", label: "Đã hủy" },
  { value: "Completed", label: "Hoàn thành" },
]

/** What a person may do with a pet that was shared with them. */
export const ACCESS_ROLES: Choice[] = [
  { value: "Viewer", label: "Người xem" },
  { value: "Editor", label: "Người chỉnh sửa" },
]

/** How much of a pet's health profile a share code shows. */
export const SHARE_SCOPES: Array<Choice & { value: PetHealthShareScope; description: string }> = [
  {
    value: "EmergencySummary",
    label: "Tóm tắt khẩn cấp",
    description: "Thông tin cơ bản, dị ứng, bệnh mạn tính và cảnh báo cần lưu ý.",
  },
  {
    value: "ClinicVisit",
    label: "Lần khám tại phòng khám",
    description: "Tóm tắt y tế phục vụ buổi khám, ẩn các ghi chú nhạy cảm.",
  },
  {
    value: "FullHealthProfile",
    label: "Toàn bộ hồ sơ sức khỏe",
    description: "Bao gồm hồ sơ, kết quả khám, đơn thuốc và thông tin liên hệ chủ nuôi.",
  },
]

const labelOf = (choices: Choice[], value?: string | null) =>
  choices.find((choice) => choice.value.toLowerCase() === value?.toLowerCase())?.label ?? (value || "-")

export const petGenderLabel = (gender?: string | null) => labelOf(PET_GENDERS, gender)
export const neuteredLabel = (isNeutered?: string | null) => labelOf(NEUTERED_CHOICES, isNeutered)
export const medicalRecordTypeLabel = (type: string) => labelOf(MEDICAL_RECORD_TYPES, type)
export const accessRoleLabel = (role: string) => labelOf(ACCESS_ROLES, role)
export const shareScopeLabel = (scope: string) => labelOf(SHARE_SCOPES, scope)
export const reminderStatusLabel = (status: string) => labelOf(REMINDER_STATUSES, status)
export const reminderTypeLabel = (type: string) =>
  type === "AbandonedUpgrade" ? "Nhắc nâng cấp Premium" : labelOf(REMINDER_TYPES, type)

export function reminderStatusVariant(status: string) {
  switch (status.toLowerCase()) {
    case "pending":
      return "pending"
    case "sent":
      return "success"
    case "dismissed":
      return "info"
    default:
      return "default"
  }
}
