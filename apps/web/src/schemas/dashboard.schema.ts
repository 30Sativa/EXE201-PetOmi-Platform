import { z } from "zod"

import { todayDateInput } from "@/lib/format"

export const OwnerProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Tên phải có ít nhất 2 ký tự").max(100, "Tên tối đa 100 ký tự"),
  phone: z.string().trim().regex(/^\+?[0-9]{9,15}$/, "Số điện thoại không hợp lệ"),
  dateOfBirth: z.string().refine((day) => day <= todayDateInput(), "Ngày sinh không thể ở tương lai"),
  address: z.string().trim().min(2, "Vui lòng nhập địa chỉ").max(500, "Địa chỉ tối đa 500 ký tự"),
})

export type OwnerProfileForm = z.infer<typeof OwnerProfileSchema>
