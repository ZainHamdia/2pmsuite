"use client"

import { useCallback, useMemo, useState } from "react"
import { onboardingRepository } from "../repositories"
import type { Onboarding, OnboardingStep } from "../types/onboarding/onboarding"
import type { ApiErrorResponse } from "../types/common"

interface OnboardingState {
  onboarding: Onboarding | null
  isLoading: boolean
  isCompleting: boolean
  error: string | null
}

export interface IOnboardingViewModel {
  state: OnboardingState
  load: () => Promise<void>
  completeStep: (step: OnboardingStep) => Promise<boolean>
}

/** Shared onboarding-progress viewmodel (backend-driven). */
export function useOnboardingViewModel(): IOnboardingViewModel {
  const [state, setState] = useState<OnboardingState>({
    onboarding: null,
    isLoading: true,
    isCompleting: false,
    error: null,
  })

  const load = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await onboardingRepository.getOnboarding()
      setState((p) => ({
        ...p,
        onboarding: res.success && res.data ? res.data.onboarding : null,
        isLoading: false,
      }))
    } catch (error) {
      const r = (error as { response?: ApiErrorResponse }).response
      setState((p) => ({ ...p, isLoading: false, error: r?.message || "Failed to load onboarding." }))
    }
  }, [])

  const completeStep = useCallback(async (step: OnboardingStep): Promise<boolean> => {
    setState((p) => ({ ...p, isCompleting: true, error: null }))
    try {
      const res = await onboardingRepository.completeStep({ step })
      if (res.success && res.data) {
        setState((p) => ({ ...p, onboarding: res.data!.onboarding, isCompleting: false }))
        return true
      }
      setState((p) => ({ ...p, isCompleting: false, error: res.message || "Could not save progress." }))
      return false
    } catch (error) {
      const r = (error as { response?: ApiErrorResponse }).response
      setState((p) => ({ ...p, isCompleting: false, error: r?.message || "Could not save progress." }))
      return false
    }
  }, [])

  return useMemo(() => ({ state, load, completeStep }), [state, load, completeStep])
}
