export interface CompleteProfileResponse {
  profileId: string
  userId: string
  fullName: string
  phone: string
  dateOfBirth: string | null
  gender: string
  address: string | null
  isProfileCompleted: boolean
}

export interface ProfileResponse {
  profileId: string
  userId: string
  fullName: string | null
  phone: string | null
  avatarUrl: string | null
  dateOfBirth: string | null
  gender: string | null
  address: string | null
  createdAt: string
  updatedAt: string | null
}

/** What is left out stays as it is. */
export interface UpdateProfileRequest {
  fullName?: string
  phone?: string
  avatarUrl?: string
  /** Without it the API cannot delete the picture when another one replaces it. */
  avatarCloudinaryPublicId?: string
  dateOfBirth?: string
  gender?: "Male" | "Female" | "Other"
  address?: string
}
