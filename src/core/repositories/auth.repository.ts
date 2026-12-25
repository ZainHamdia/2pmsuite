import { useMemo } from "react"
import { apiClient } from "../api-client"
import { LOCAL } from "@/src/lib/api-config"
import type {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  MeResponse,
  RegisterRequest,
  ResetPasswordRequest,
} from "../types/auth/auth"
import type { ApiResponse } from "../types/common"

/**
 * Auth data access. Calls same-origin BFF routes (`/api/auth/*`) only — never
 * the Laravel backend directly.
 */
export class AuthRepository {
  login(request: LoginRequest): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>(LOCAL.AUTH.LOGIN, request)
  }

  register(request: RegisterRequest): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>(LOCAL.AUTH.REGISTER, request)
  }

  forgotPassword(request: ForgotPasswordRequest): Promise<ApiResponse> {
    return apiClient.post<ApiResponse>(LOCAL.AUTH.FORGOT_PASSWORD, request)
  }

  resetPassword(request: ResetPasswordRequest): Promise<ApiResponse> {
    return apiClient.post<ApiResponse>(LOCAL.AUTH.RESET_PASSWORD, request)
  }

  getMe(): Promise<MeResponse> {
    return apiClient.get<MeResponse>(LOCAL.AUTH.ME)
  }

  logout(): Promise<ApiResponse> {
    return apiClient.post<ApiResponse>(LOCAL.AUTH.LOGOUT)
  }
}

export const authRepository = new AuthRepository()

/** Hook form for components/viewmodels. */
export function useAuthRepository(): AuthRepository {
  return useMemo(() => authRepository, [])
}
