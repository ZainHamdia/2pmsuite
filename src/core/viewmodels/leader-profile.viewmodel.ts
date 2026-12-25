"use client"

import { useCallback, useMemo, useState } from "react"
import { leaderRepository } from "../repositories"
import type { LeaderProfile, UpdateLeaderProfileRequest } from "../types/leader/leader"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

interface LeaderProfileState {
  profile: LeaderProfile | null
  isLoading: boolean
  isSaving: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface ILeaderProfileViewModel {
  state: LeaderProfileState
  load: () => Promise<void>
  save: (data: UpdateLeaderProfileRequest) => Promise<boolean>
  clearErrors: () => void
}

/** Shared leader-profile viewmodel — used by onboarding Step 1 and the dashboard Core Information page. */
export function useLeaderProfileViewModel(): ILeaderProfileViewModel {
  const [state, setState] = useState<LeaderProfileState>({
    profile: null,
    isLoading: true,
    isSaving: false,
    error: null,
    validationErrors: null,
  })

  const load = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await leaderRepository.getProfile()
      setState((p) => ({
        ...p,
        profile: res.success && res.data ? res.data.profile : null,
        isLoading: false,
      }))
    } catch (error) {
      const r = (error as { response?: ApiErrorResponse }).response
      setState((p) => ({ ...p, isLoading: false, error: r?.message || "Failed to load profile." }))
    }
  }, [])

  const save = useCallback(async (data: UpdateLeaderProfileRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
    try {
      const res = await leaderRepository.updateProfile(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, profile: res.data!.profile, isSaving: false }))
        return true
      }
      setState((p) => ({
        ...p,
        isSaving: false,
        error: res.message || "Save failed.",
        validationErrors: res.errors ?? null,
      }))
      return false
    } catch (error) {
      const r = (error as { response?: ApiErrorResponse }).response
      setState((p) => ({
        ...p,
        isSaving: false,
        error: r?.message || "Save failed. Please try again.",
        validationErrors: r?.errors ?? null,
      }))
      return false
    }
  }, [])

  const clearErrors = useCallback(
    () => setState((p) => ({ ...p, error: null, validationErrors: null })),
    [],
  )

  return useMemo(() => ({ state, load, save, clearErrors }), [state, load, save, clearErrors])
}
