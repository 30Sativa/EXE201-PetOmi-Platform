import type { AdminUserListResponse, ClinicListItemResponse } from "@/types"

export const adminUser = (values: Partial<AdminUserListResponse> = {}): AdminUserListResponse => ({
  userId: "user-1",
  email: "an@example.com",
  fullName: "Nguyễn An",
  phone: null,
  dateOfBirth: null,
  address: null,
  emailVerified: true,
  isActive: true,
  isProfileCompleted: true,
  createdAt: "2026-12-01T00:00:00Z",
  lastLoginAt: null,
  roles: ["Owner"],
  ...values,
})

export const adminClinic = (values: Partial<ClinicListItemResponse> = {}): ClinicListItemResponse => ({
  clinicId: "clinic-1",
  clinicName: "Phòng khám Hoa Mai",
  address: null,
  phone: null,
  email: null,
  licenseNumber: null,
  licenseImageUrl: null,
  licenseCloudinaryPublicId: null,
  hasLicenseFile: true,
  status: "Pending",
  rejectedReason: null,
  createdAt: "2026-12-01T00:00:00Z",
  ...values,
})
