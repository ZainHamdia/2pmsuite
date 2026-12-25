"use client"

import { useCallback, useMemo, useState } from "react"
import { businessRepository } from "../repositories"
import type { FiveYearStrategy, GenerateStrategyRequest } from "../types/business/strategy"
import type { ApiErrorResponse } from "../types/common"

interface StrategyState {
  strategy: FiveYearStrategy | null
  hasActivePlan: boolean
  isLoading: boolean
  isGenerating: boolean
  isRegenerating: boolean
  error: string | null
  generateError: string | null
  regenerateError: string | null
}

export interface IBusinessStrategyViewModel {
  state: StrategyState
  load: () => Promise<void>
  generate: (data: GenerateStrategyRequest) => Promise<boolean>
  regenerate: (data: GenerateStrategyRequest) => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response
const aiOrMessage = (r?: ApiErrorResponse, fallback?: string) => r?.errors?.ai?.[0] || r?.message || fallback

/** Shared 5-year strategy viewmodel. 404 = empty; requires an active plan (422 otherwise). */
export function useBusinessStrategyViewModel(): IBusinessStrategyViewModel {
  const [state, setState] = useState<StrategyState>({
    strategy: null,
    hasActivePlan: false,
    isLoading: true,
    isGenerating: false,
    isRegenerating: false,
    error: null,
    generateError: null,
    regenerateError: null,
  })

  const load = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    const [strategy, hasActivePlan] = await Promise.all([
      businessRepository.getFiveYearStrategy().then((r) => (r.success && r.data ? r.data.strategy : null)).catch((e) => {
        if (errResponse(e)?.status === 404) return null
        throw e
      }),
      businessRepository.getCurrentPlan().then((r) => !!(r.success && r.data?.plan)).catch(() => false),
    ]).catch((e) => {
      setState((p) => ({ ...p, isLoading: false, error: errResponse(e)?.message || "Failed to load strategy." }))
      return [null, false] as const
    })
    setState((p) => ({ ...p, strategy, hasActivePlan, isLoading: false }))
  }, [])

  const generate = useCallback(async (data: GenerateStrategyRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isGenerating: true, generateError: null }))
    try {
      const res = await businessRepository.generateFiveYearStrategy(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, strategy: res.data!.strategy, isGenerating: false }))
        return true
      }
      const msg = res.errors?.business_plan?.[0] || aiOrMessage(undefined, res.message || "Generation failed.")
      setState((p) => ({ ...p, isGenerating: false, generateError: msg }))
      return false
    } catch (e) {
      const r = errResponse(e)
      const msg = r?.errors?.business_plan?.[0] || aiOrMessage(r, "Generation failed. Please try again.")
      setState((p) => ({ ...p, isGenerating: false, generateError: msg }))
      return false
    }
  }, [])

  const regenerate = useCallback(async (data: GenerateStrategyRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isRegenerating: true, regenerateError: null }))
    try {
      const res = await businessRepository.regenerateFiveYearStrategy(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, strategy: res.data!.strategy, isRegenerating: false }))
        return true
      }
      setState((p) => ({ ...p, isRegenerating: false, regenerateError: aiOrMessage(undefined, res.message || "Regeneration failed.") }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, isRegenerating: false, regenerateError: aiOrMessage(errResponse(e), "Regeneration failed. Please try again.") }))
      return false
    }
  }, [])

  return useMemo(() => ({ state, load, generate, regenerate }), [state, load, generate, regenerate])
}
