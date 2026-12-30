// =========================
// User
// =========================

export interface User {
  id: string
  email: string
  role: string
  activeRole: string
  roles: string[]
}

export interface AuthSessionMetadata {
  userId?: string
  email?: string
  activeRole?: string
  roles?: string[]
}

// =========================
// Auth Context
// =========================

export interface AuthContextType {
  user: User | null
  isAuthenticated: boolean

  setAuthFromTokens: (
    accessToken: string,
    refreshToken: string,
    metadata?: AuthSessionMetadata,
  ) => void

  logout: () => Promise<void>
}

// =========================
// Auth API Responses
// =========================

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  email: string
  userId: string
  isProfileCompleted: boolean
  requiresPasswordSetup?: boolean
  activeRole: string
  roles: string[]
}

export interface VerifyEmailResponse {
  accessToken: string
  refreshToken: string
  email: string
  isProfileCompleted: boolean
  activeRole: string
  roles: string[]
  message: string
}

export interface UserProfileInfo {
  fullName: string | null
  phone: string | null
  avatarUrl: string | null
  dateOfBirth: string | null
  gender: string | null
  address: string | null
}

export interface VetProfileInfo {
  vetProfileId: string
  specialization: string | null
  licenseNumber: string | null
  isActive: boolean
}

export interface GetCurrentUserResponse {
  userId: string
  email: string
  emailVerified: boolean
  hasPassword: boolean
  isActive: boolean
  isProfileCompleted: boolean
  createdAt: string
  lastLoginAt: string | null
  profile: UserProfileInfo | null
  roles: string[]
  vetProfile: VetProfileInfo | null
}

