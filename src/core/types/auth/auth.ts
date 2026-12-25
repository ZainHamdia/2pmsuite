import type { ApiResponse } from "../common"

/** 2PM roles. Team-member flows arrive in Phase 7. */
export type UserRole = "leader" | "team_member"

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  phone: string | null
  is_active: boolean
  email_verified_at: string | null
  last_login_at: string | null
  created_at: string
  updated_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
  password_confirmation: string
  /** Leader signup sends "leader". Invite acceptance sends invite_token and NO role (backend forces team_member). */
  role?: UserRole
  phone?: string
  business_name?: string
  invite_token?: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  email: string
  token: string
  password: string
  password_confirmation: string
}

/** `data` payload returned by login/register. */
export interface AuthData {
  token: string
  user: User
  member?: unknown | null
}

export type AuthResponse = ApiResponse<AuthData>
export type MeResponse = ApiResponse<{ user: User }>
