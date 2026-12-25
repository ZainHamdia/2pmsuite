"use client"

import { useCallback, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthRepository } from "@/src/core/repositories"
import type { LoginRequest } from "@/src/core/types/auth/auth"
import type { ApiErrorResponse, ValidationErrors } from "@/src/core/types/common"

interface LoginState {
  isLoading: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface ILoginViewModel {
  state: LoginState
  login: (credentials: LoginRequest) => Promise<boolean>
  clearErrors: () => void
}

export function useLoginViewModel(): ILoginViewModel {
  const router = useRouter()
  const repository = useAuthRepository()
  const [state, setState] = useState<LoginState>({
    isLoading: false,
    error: null,
    validationErrors: null,
  })

  const login = useCallback(
    async (credentials: LoginRequest): Promise<boolean> => {
      setState({ isLoading: true, error: null, validationErrors: null })
      try {
        const res = await repository.login(credentials)
        if (res.success && res.data) {
          // Leader-only web; a team_member is sent to the continue-in-app bridge, not the dashboard.
          router.push(res.data.user?.role === "team_member" ? "/continue-in-app" : "/onboarding")
          return true
        }
        setState({
          isLoading: false,
          error: res.message || "Login failed.",
          validationErrors: res.errors ?? null,
        })
        return false
      } catch (error) {
        const response = (error as { response?: ApiErrorResponse }).response
        setState({
          isLoading: false,
          error: response?.message || "Login failed. Please try again.",
          validationErrors: response?.errors ?? null,
        })
        return false
      }
    },
    [repository, router],
  )

  const clearErrors = useCallback(
    () => setState((prev) => ({ ...prev, error: null, validationErrors: null })),
    [],
  )

  return useMemo(() => ({ state, login, clearErrors }), [state, login, clearErrors])
}
