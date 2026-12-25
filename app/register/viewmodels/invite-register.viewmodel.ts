"use client"

import { useCallback, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuthRepository } from "@/src/core/repositories"
import type { ApiErrorResponse, ValidationErrors } from "@/src/core/types/common"

export interface InviteRegisterData {
  name: string
  email: string
  password: string
  password_confirmation: string
  invite_token: string
}

interface State {
  isLoading: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface IInviteRegisterViewModel {
  state: State
  submit: (data: InviteRegisterData) => Promise<boolean>
  clearErrors: () => void
}

/** Invite acceptance — registers a team_member (backend forces the role from a valid invite_token). */
export function useInviteRegisterViewModel(): IInviteRegisterViewModel {
  const router = useRouter()
  const repository = useAuthRepository()
  const [state, setState] = useState<State>({ isLoading: false, error: null, validationErrors: null })

  const submit = useCallback(
    async (data: InviteRegisterData): Promise<boolean> => {
      setState({ isLoading: true, error: null, validationErrors: null })
      try {
        // No `role` — a valid invite_token makes the backend force team_member.
        const res = await repository.register(data)
        if (res.success && res.data) {
          router.push("/continue-in-app")
          return true
        }
        setState({ isLoading: false, error: res.message || "Could not create your account.", validationErrors: res.errors ?? null })
        return false
      } catch (error) {
        const r = (error as { response?: ApiErrorResponse }).response
        setState({ isLoading: false, error: r?.message || "Could not create your account.", validationErrors: r?.errors ?? null })
        return false
      }
    },
    [repository, router],
  )

  const clearErrors = useCallback(() => setState((p) => ({ ...p, error: null, validationErrors: null })), [])

  return useMemo(() => ({ state, submit, clearErrors }), [state, submit, clearErrors])
}
