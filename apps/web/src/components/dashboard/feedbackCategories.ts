import type { WebsiteFeedbackCategory } from "@/types"

export const FEEDBACK_CATEGORIES: Record<WebsiteFeedbackCategory, string> = {
  General: "Góp ý chung",
  Bug: "Báo lỗi",
  Feature: "Đề xuất tính năng",
  UX: "Trải nghiệm sử dụng",
  Performance: "Tốc độ/hiệu năng",
}

export const describeFeedbackCategory = (category: string) =>
  Object.entries(FEEDBACK_CATEGORIES).find(([name]) => name === category)?.[1] ?? category
