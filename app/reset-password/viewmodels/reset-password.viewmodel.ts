"use client"

import { useCallback, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useAuthRepository } from "@/src/core/repositories"
import type { ResetPasswordRequest } from "@/src/core/types/auth/auth"
import type { ApiErrorResponse, ValidationErrors } from "@/src/core/types/common"

interface ResetPasswordState {
  isLoading: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface IResetPasswordViewModel {
  state: ResetPasswordState
  submit: (request: ResetPasswordRequest) => Promise<boolean>
  clearErrors: () => void
}

export function useResetPasswordViewModel(): IResetPasswordViewModel {
  const router = useRouter()
  const repository = useAuthRepository()
  const [state, setState] = useState<ResetPasswordState>({
    isLoading: false,
    error: null,
    validationErrors: null,
  })

  const submit = useCallback(
    async (request: ResetPasswordRequest): Promise<boolean> => {
      setState({ isLoading: true, error: null, validationErrors: null })
      try {
        const res = await repository.resetPassword(request)
        if (res.success) {
          toast.success(res.message || "Password has been reset.")
          router.push("/login")
          return true
        }
        setState({
          isLoading: false,
          error: res.message || "Reset failed.",
          validationErrors: res.errors ?? null,
        })
        return false
      } catch (error) {
        const response = (error as { response?: ApiErrorResponse }).response
        setState({
          isLoading: false,
          error: response?.message || "Reset failed. Please try again.",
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

  return useMemo(() => ({ state, submit, clearErrors }), [state, submit, clearErrors])
}
