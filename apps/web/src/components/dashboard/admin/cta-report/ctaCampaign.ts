export type CallToAction = "chat" | "signup"

interface CampaignDay {
  day: string
  callToAction: CallToAction
  /** How often the post was shown, from the statistics of the social network. */
  impressions: number
  /** How often it led to the website, from Google Analytics by `utm_content`. */
  clicks: number
}

/** SAMPLE NUMBERS. Replace them when the real ones are known; nothing is measured by the app itself. */
export const CAMPAIGN: CampaignDay[] = [
  { day: "Thứ 2", callToAction: "chat", impressions: 5200, clicks: 312 },
  { day: "Thứ 3", callToAction: "chat", impressions: 6100, clicks: 402 },
  { day: "Thứ 4", callToAction: "chat", impressions: 5800, clicks: 365 },
  { day: "Thứ 5", callToAction: "signup", impressions: 5600, clicks: 221 },
  { day: "Thứ 6", callToAction: "signup", impressions: 6400, clicks: 268 },
  { day: "Thứ 7", callToAction: "signup", impressions: 7100, clicks: 305 },
]

export const CALLS_TO_ACTION = {
  chat: { label: "Chat với AI ngay", bar: "bg-po-primary", soft: "bg-po-primary-soft", text: "text-po-primary" },
  signup: { label: "Đăng ký ngay", bar: "bg-sky-500", soft: "bg-sky-50", text: "text-sky-600" },
} as const

/** The share of the people who saw a post and clicked on it, in percent. */
export const clickRate = ({ impressions, clicks }: { impressions: number; clicks: number }) =>
  impressions === 0 ? 0 : (clicks / impressions) * 100

export const sumUp = (days: CampaignDay[]) => ({
  impressions: days.reduce((sum, day) => sum + day.impressions, 0),
  clicks: days.reduce((sum, day) => sum + day.clicks, 0),
})

export const resultOf = (callToAction: CallToAction) =>
  sumUp(CAMPAIGN.filter((day) => day.callToAction === callToAction))
