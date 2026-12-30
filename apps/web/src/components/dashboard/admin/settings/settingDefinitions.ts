interface SettingDefinition {
  label: string
  description: string
  type: "number" | "boolean"
}

/** The settings that the API reads. One that is missing here is shown with its key and the description of the API. */
export const SETTING_DEFINITIONS: Record<string, SettingDefinition> = {
  "Promotion:Trial:Enabled": {
    label: "Bật dùng thử miễn phí",
    description: "Cho phép user kích hoạt dùng thử Premium",
    type: "boolean",
  },
  "Promotion:Trial:Days": {
    label: "Số ngày dùng thử",
    description: "Số ngày dùng thử Premium miễn phí",
    type: "number",
  },
  "Promotion:EarlyBird:Enabled": {
    label: "Bật giảm giá Early Users",
    description: "Bật/tắt ưu đãi giảm giá cho người dùng sớm",
    type: "boolean",
  },
  "Promotion:EarlyBird:DiscountPercent": {
    label: "Phần trăm giảm giá (%)",
    description: "Mức giảm giá cho Early Users",
    type: "number",
  },
  "Promotion:EarlyBird:Cycles": {
    label: "Số kỳ được giảm giá",
    description: "Số kỳ thanh toán đầu được áp dụng giảm giá",
    type: "number",
  },
  "Promotion:Referral:Enabled": {
    label: "Bật giới thiệu bạn bè",
    description: "Bật/tắt ưu đãi giới thiệu bạn bè",
    type: "boolean",
  },
  "Promotion:Referral:BonusMessages": {
    label: "Lượt AI thưởng mỗi giới thiệu",
    description: "Số lượt nhắn AI cộng thêm cho mỗi giới thiệu thành công",
    type: "number",
  },
}
