"use client"

import { useCallback, useMemo, useState } from "react"
import { businessRepository } from "../repositories"
import type { BusinessPlan, CheckInRequest, GeneratePlanRequest } from "../types/business/plan"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

interface PlanState {
  plan: BusinessPlan | null
  isLoading: boolean
  isGenerating: boolean
  isCheckingIn: boolean
  isRegenerating: boolean
  error: string | null
  generateError: string | null
  regenerateError: string | null
  validationErrors: ValidationErrors | null
}

export interface IBusinessPlanViewModel {
  state: PlanState
  loadCurrent: () => Promise<void>
  generate: (data: GeneratePlanRequest) => Promise<boolean>
  submitCheckIn: (planId: number, data: CheckInRequest) => Promise<boolean>
  regenerate: (planId: number, summary: string) => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response
const aiOrMessage = (r?: ApiErrorResponse, fallback?: string) => r?.errors?.ai?.[0] || r?.message || fallback

/** Shared business-plan viewmodel. 404 = empty state; 502 keeps the current active version. */
export function useBusinessPlanViewModel(): IBusinessPlanViewModel {
  const [state, setState] = useState<PlanState>({
    plan: null,
    isLoading: true,
    isGenerating: false,
    isCheckingIn: false,
    isRegenerating: false,
    error: null,
    generateError: null,
    regenerateError: null,
    validationErrors: null,
  })

  const loadCurrent = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await businessRepository.getCurrentPlan()
      setState((p) => ({ ...p, plan: res.success && res.data ? res.data.plan : null, isLoading: false }))
    } catch (e) {
      const r = errResponse(e)
      if (r?.status === 404) setState((p) => ({ ...p, plan: null, isLoading: false }))
      else setState((p) => ({ ...p, isLoading: false, error: r?.message || "Failed to load the business plan." }))
    }
  }, [])

  const generate = useCallback(async (data: GeneratePlanRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isGenerating: true, generateError: null }))
    try {
      const res = await businessRepository.generatePlan(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, plan: res.data!.plan, isGenerating: false }))
        return true
      }
      setState((p) => ({ ...p, isGenerating: false, generateError: aiOrMessage(undefined, res.message || "Generation failed.") }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, isGenerating: false, generateError: aiOrMessage(errResponse(e), "Generation failed. Please try again.") }))
      return false
    }
  }, [])

  const submitCheckIn = useCallback(async (planId: number, data: CheckInRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isCheckingIn: true, error: null, validationErrors: null }))
    try {
      const res = await businessRepository.submitCheckIn(planId, data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, plan: res.data!.plan, isCheckingIn: false }))
        return true
      }
      setState((p) => ({ ...p, isCheckingIn: false, error: res.message || "Could not submit check-in.", validationErrors: res.errors ?? null }))
      return false
    } catch (e) {
      const r = errResponse(e)
      setState((p) => ({ ...p, isCheckingIn: false, error: r?.message || "Could not submit check-in.", validationErrors: r?.errors ?? null }))
      return false
    }
  }, [])

  const regenerate = useCallback(async (planId: number, summary: string): Promise<boolean> => {
    setState((p) => ({ ...p, isRegenerating: true, regenerateError: null }))
    try {
      const res = await businessRepository.regeneratePlan(planId, { summary: summary || null })
      if (res.success && res.data) {
        setState((p) => ({ ...p, plan: res.data!.plan, isRegenerating: false }))
        return true
      }
      setState((p) => ({ ...p, isRegenerating: false, regenerateError: aiOrMessage(undefined, res.message || "Regeneration failed.") }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, isRegenerating: false, regenerateError: aiOrMessage(errResponse(e), "Regeneration failed. Please try again.") }))
      return false
    }
  }, [])

  return useMemo(
    () => ({ state, loadCurrent, generate, submitCheckIn, regenerate }),
    [state, loadCurrent, generate, submitCheckIn, regenerate],
  )
}
