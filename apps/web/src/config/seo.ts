export const SITE_URL = "https://www.petomi.cloud"
export const SITE_NAME = "PetOmi"

export const DEFAULT_DESCRIPTION =
  "PetOmi là nền tảng chăm sóc thú cưng với trợ lý AI: ghi nhận triệu chứng, lưu hồ sơ sức khỏe, đặt lịch khám và kết nối với phòng khám thú y đã được xác thực."

export const DEFAULT_OG_IMAGE = `${SITE_URL}/hero-pets-new.png`

export const DEFAULT_LOCALE = "vi_VN"

export const TWITTER_HANDLE = "@petomi"

export function buildTitle(pageTitle?: string): string {
  if (!pageTitle) return `${SITE_NAME} — Trợ lý AI chăm sóc sức khỏe thú cưng`
  return `${pageTitle} | ${SITE_NAME}`
}

export function absoluteUrl(path = "/"): string {
  if (path.startsWith("http")) return path
  const clean = path.startsWith("/") ? path : `/${path}`
  return `${SITE_URL}${clean === "/" ? "" : clean}`
}
