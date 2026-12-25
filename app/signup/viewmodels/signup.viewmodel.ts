"use client"

import { useCallback, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthRepository } from "@/src/core/repositories"
import type { RegisterRequest } from "@/src/core/types/auth/auth"
import type { ApiErrorResponse, ValidationErrors } from "@/src/core/types/common"

interface SignupState {
  isLoading: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface ISignupViewModel {
  state: SignupState
  register: (request: RegisterRequest) => Promise<boolean>
  clearErrors: () => void
}

export function useSignupViewModel(): ISignupViewModel {
  const router = useRouter()
  const repository = useAuthRepository()
  const [state, setState] = useState<SignupState>({
    isLoading: false,
    error: null,
    validationErrors: null,
  })

  const register = useCallback(
    async (request: RegisterRequest): Promise<boolean> => {
      setState({ isLoading: true, error: null, validationErrors: null })
      try {
        // Phase 1 registers leaders only.
        const res = await repository.register({ role: "leader", ...request })
        if (res.success && res.data) {
          router.push("/onboarding")
          return true
        }
        setState({
          isLoading: false,
          error: res.message || "Registration failed.",
          validationErrors: res.errors ?? null,
        })
        return false
      } catch (error) {
        const response = (error as { response?: ApiErrorResponse }).response
        setState({
          isLoading: false,
          error: response?.message || "Registration failed. Please try again.",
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

  return useMemo(() => ({ state, register, clearErrors }), [state, register, clearErrors])
}
