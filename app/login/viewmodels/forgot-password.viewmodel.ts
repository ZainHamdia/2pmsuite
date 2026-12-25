"use client"

import { useCallback, useMemo, useState } from "react"
import { useAuthRepository } from "@/src/core/repositories"
import type { ApiErrorResponse, ValidationErrors } from "@/src/core/types/common"

interface ForgotPasswordState {
  isLoading: boolean
  sent: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface IForgotPasswordViewModel {
  state: ForgotPasswordState
  submit: (email: string) => Promise<void>
  reset: () => void
}

export function useForgotPasswordViewModel(): IForgotPasswordViewModel {
  const repository = useAuthRepository()
  const [state, setState] = useState<ForgotPasswordState>({
    isLoading: false,
    sent: false,
    error: null,
    validationErrors: null,
  })

  const submit = useCallback(
    async (email: string) => {
      setState({ isLoading: true, sent: false, error: null, validationErrors: null })
      try {
        const res = await repository.forgotPassword({ email })
        // The endpoint returns the same success message whether the email exists or not.
        if (res.success) {
          setState({ isLoading: false, sent: true, error: null, validationErrors: null })
        } else {
          setState({
            isLoading: false,
            sent: false,
            error: res.message || "Request failed.",
            validationErrors: res.errors ?? null,
          })
        }
      } catch (error) {
        const response = (error as { response?: ApiErrorResponse }).response
        setState({
          isLoading: false,
          sent: false,
          error: response?.message || "Request failed. Please try again.",
          validationErrors: response?.errors ?? null,
        })
      }
    },
    [repository],
  )

  const reset = useCallback(
    () => setState({ isLoading: false, sent: false, error: null, validationErrors: null }),
    [],
  )

  return useMemo(() => ({ state, submit, reset }), [state, submit, reset])
}
