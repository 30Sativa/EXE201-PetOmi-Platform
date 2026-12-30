const STATUSES: Record<string, string> = {
  pending: "Đang xử lý",
  processing: "Đang phân tích",
  completed: "Đã xong",
  failed: "Lỗi",
  cancelled: "Đã dừng",
}

const INTENTS: Record<string, string> = {
  general: "Hỏi đáp chung",
  nutrition: "Dinh dưỡng",
  symptom: "Triệu chứng",
  vaccine: "Tiêm phòng",
  emergency: "Khẩn cấp",
  appointment: "Lịch hẹn",
  billing: "Thanh toán",
  grooming: "Làm đẹp",
  training: "Huấn luyện",
  behavior: "Hành vi",
  product: "Sản phẩm",
}

const URGENCY_LEVELS: Record<string, string> = {
  critical: "Mức độ: rất gấp",
  high: "Mức độ: cao",
  normal: "Mức độ: bình thường",
}

const VET_ADVICE: Record<string, { label: string; className: string }> = {
  urgent: { label: "Khẩn cấp — gặp bác sĩ ngay", className: "bg-po-danger-soft text-po-danger ring-po-danger-soft" },
  watch: { label: "Theo dõi sát", className: "bg-yellow-50 text-yellow-700 ring-yellow-200" },
  monitor: { label: "Nên đi khám", className: "bg-blue-50 text-blue-700 ring-blue-200" },
}

/** What the API may send but the owner has no use for is undefined, and not shown. */
const find = <T,>(known: Record<string, T>, value?: string | null): T | undefined => known[value?.toLowerCase() ?? ""]

export const messageStatusLabel = (status: string) => find(STATUSES, status) ?? status
export const intentLabel = (intent?: string | null) => find(INTENTS, intent)
export const urgencyLabel = (level?: string | null) => find(URGENCY_LEVELS, level)
export const vetAdvice = (recommendation?: string | null) => find(VET_ADVICE, recommendation)
