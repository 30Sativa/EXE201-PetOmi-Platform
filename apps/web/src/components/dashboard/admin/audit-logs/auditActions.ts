import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  Clock,
  CreditCard,
  Globe,
  HeartHandshake,
  KeyRound,
  LogIn,
  Pill,
  Receipt,
  ShieldAlert,
  ShoppingBag,
  Stethoscope,
  UserCog,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react"

interface AuditCategory {
  label: string
  icon: LucideIcon
  color: string
  /** The names the API writes, with what the admin reads. The filter of the API needs exactly these names. */
  actions: Record<string, string>
}

export const AUDIT_CATEGORIES: Record<string, AuditCategory> = {
  Clinic: {
    label: "Phòng khám",
    icon: ShieldAlert,
    color: "text-po-primary",
    actions: {
      CreateClinic: "Tạo phòng khám",
      ResubmitClinic: "Gửi lại hồ sơ phòng khám",
      ApproveClinic: "Duyệt phòng khám",
      RejectClinic: "Từ chối phòng khám",
      UpdateClinicInfo: "Cập nhật phòng khám",
      AddClinicService: "Thêm dịch vụ",
      UpdateClinicService: "Cập nhật dịch vụ",
      DeleteClinicService: "Xóa dịch vụ",
      SetDoctorSchedule: "Đặt lịch làm việc",
      DeleteDoctorSchedule: "Xóa lịch làm việc",
    },
  },
  Role: {
    label: "Quyền",
    icon: KeyRound,
    color: "text-po-warning",
    actions: { AssignAdminRole: "Gán Admin", RevokeAdminRole: "Thu hồi Admin" },
  },
  User: {
    label: "Tài khoản",
    icon: UsersRound,
    color: "text-po-success",
    actions: { ActivateUser: "Mở khóa tài khoản", DeactivateUser: "Khóa tài khoản" },
  },
  Auth: {
    label: "Đăng nhập",
    icon: LogIn,
    color: "text-po-text-muted",
    actions: {
      Login: "Đăng nhập",
      Register: "Đăng ký",
      "ToggleRole:Owner": "Chuyển sang vai trò Owner",
      "ToggleRole:Vet": "Chuyển sang vai trò bác sĩ",
    },
  },
  Appointment: {
    label: "Lịch hẹn",
    icon: Clock,
    color: "text-po-primary",
    actions: {
      BookAppointment: "Đặt lịch",
      ConfirmAppointment: "Xác nhận lịch",
      RejectAppointment: "Từ chối lịch",
      RescheduleAppointment: "Đổi lịch",
      CancelAppointment: "Hủy lịch",
      CheckIn: "Check-in",
      CompleteAppointment: "Hoàn thành lịch",
      MarkNoShow: "Đánh dấu không đến",
      CreateWalkIn: "Tiếp nhận tại quầy",
      CreateEmergency: "Tiếp nhận cấp cứu",
      CreateGuestWalkInIntake: "Tiếp nhận khách vãng lai",
      CreateGuestEmergencyIntake: "Cấp cứu khách vãng lai",
    },
  },
  MedicalExamination: {
    label: "Khám bệnh",
    icon: Stethoscope,
    color: "text-po-success",
    actions: {
      CreateExamination: "Tạo phiếu khám",
      UpdateExamination: "Cập nhật phiếu khám",
      CompleteExamination: "Hoàn thành khám",
    },
  },
  Prescription: {
    label: "Đơn thuốc",
    icon: Pill,
    color: "text-po-success",
    actions: {
      AddPrescriptionItem: "Thêm thuốc vào đơn",
      UpdatePrescriptionItem: "Cập nhật thuốc trong đơn",
      DeletePrescriptionItem: "Xóa thuốc khỏi đơn",
    },
  },
  Inventory: {
    label: "Kho thuốc",
    icon: Boxes,
    color: "text-po-warning",
    actions: {
      AddInventoryItem: "Thêm mặt hàng",
      DeleteInventoryItem: "Xóa mặt hàng",
      StockIn: "Nhập kho",
      StockOut: "Xuất kho",
    },
  },
  Order: {
    label: "Đơn hàng",
    icon: ShoppingBag,
    color: "text-po-primary",
    actions: { CreateOrder: "Tạo đơn hàng", ConfirmOrder: "Xác nhận đơn hàng", CancelOrder: "Hủy đơn hàng" },
  },
  Invoice: {
    label: "Hóa đơn",
    icon: Receipt,
    color: "text-po-primary",
    actions: {
      CreateInvoice: "Tạo hóa đơn",
      AutoComposeInvoice: "Tạo hóa đơn tự động",
      PayInvoice: "Thanh toán hóa đơn",
      CancelInvoice: "Hủy hóa đơn",
      RequestSePayPayment: "Yêu cầu thanh toán SePay",
      ManualMatchSePayTransaction: "Ghép giao dịch SePay",
      DismissSePayTransaction: "Bỏ qua giao dịch SePay",
      ConfirmManualRefund: "Xác nhận hoàn tiền",
    },
  },
  ClinicPayment: {
    label: "Tài khoản nhận tiền",
    icon: CreditCard,
    color: "text-po-warning",
    actions: { UpsertClinicSePayAccount: "Cập nhật tài khoản SePay" },
  },
  ClinicStaff: {
    label: "Nhân viên",
    icon: UserCog,
    color: "text-po-primary",
    actions: { UpdateClinicStaffRole: "Đổi vai trò nhân viên", DeactivateClinicStaff: "Ngừng nhân viên" },
  },
  PetHealthShare: {
    label: "Chia sẻ hồ sơ",
    icon: HeartHandshake,
    color: "text-po-success",
    actions: { CreatePetHealthShare: "Chia sẻ hồ sơ sức khỏe", RevokePetHealthShare: "Ngừng chia sẻ hồ sơ" },
  },
  System: {
    label: "Hệ thống",
    icon: Globe,
    color: "text-po-text-muted",
    actions: { UpdateSetting: "Cập nhật cấu hình" },
  },
}

const APPROVALS = /^(Approve|Confirm|Activate|Complete|PayInvoice)/
const REMOVALS = /^(Reject|Cancel|Delete|Revoke|Dismiss)/
const WARNINGS = /^(Deactivate|MarkNoShow)/

export function describeCategory(category: string) {
  const known = AUDIT_CATEGORIES[category]
  return known ?? { label: category, icon: Globe, color: "text-po-text-muted" }
}

export function describeAction(category: string, action: string): { label: string; icon: LucideIcon; color: string } {
  const label = AUDIT_CATEGORIES[category]?.actions[action] ?? action

  if (APPROVALS.test(action)) return { label, icon: CheckCircle2, color: "text-po-success" }
  if (REMOVALS.test(action)) return { label, icon: X, color: "text-po-danger" }
  if (WARNINGS.test(action)) return { label, icon: AlertCircle, color: "text-po-warning" }

  const { icon, color } = describeCategory(category)
  return { label, icon, color }
}

const SEVERITIES: Record<string, { label: string; color: string }> = {
  Info: { label: "Thông tin", color: "text-po-text-muted" },
  Warning: { label: "Cảnh báo", color: "text-po-warning" },
  Danger: { label: "Nguy hiểm", color: "text-po-danger" },
  Success: { label: "Thành công", color: "text-po-success" },
}

export const describeSeverity = (severity: string) =>
  SEVERITIES[severity] ?? { label: severity, color: "text-po-text-muted" }
