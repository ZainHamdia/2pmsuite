"use client"

import { useCallback, useMemo, useState } from "react"
import { businessRepository } from "../repositories"
import {
  foldVisionBrandInputs,
  type VisionBrandInputValues,
  type VisionBrandStatement,
} from "../types/business/vision-brand"
import type { ApiErrorResponse } from "../types/common"

interface VisionBrandState {
  statement: VisionBrandStatement | null
  isLoading: boolean
  isGenerating: boolean
  error: string | null
  generateError: string | null
}

export interface IBusinessVisionBrandViewModel {
  state: VisionBrandState
  loadStatement: () => Promise<void>
  generate: (inputs: VisionBrandInputValues) => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response

/** Shared business vision & brand viewmodel. 502 keeps the current active statement. */
export function useBusinessVisionBrandViewModel(): IBusinessVisionBrandViewModel {
  const [state, setState] = useState<VisionBrandState>({
    statement: null,
    isLoading: true,
    isGenerating: false,
    error: null,
    generateError: null,
  })

  const loadStatement = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await businessRepository.getVisionBrand()
      setState((p) => ({ ...p, statement: res.success && res.data ? res.data.statement : null, isLoading: false }))
    } catch (e) {
      setState((p) => ({ ...p, isLoading: false, error: errResponse(e)?.message || "Failed to load vision & brand." }))
    }
  }, [])

  const generate = useCallback(async (inputs: VisionBrandInputValues): Promise<boolean> => {
    setState((p) => ({ ...p, isGenerating: true, generateError: null }))
    try {
      const res = await businessRepository.generateVisionBrand(foldVisionBrandInputs(inputs))
      if (res.success && res.data) {
        setState((p) => ({ ...p, statement: res.data!.statement, isGenerating: false }))
        return true
      }
      // 502 AI failure (or other non-2xx): keep the current statement displayed.
      const aiMsg = res.errors?.ai?.[0]
      setState((p) => ({ ...p, isGenerating: false, generateError: aiMsg || res.message || "Generation failed. Please try again." }))
      return false
    } catch (e) {
      const r = errResponse(e)
      setState((p) => ({ ...p, isGenerating: false, generateError: r?.errors?.ai?.[0] || r?.message || "Generation failed. Please try again." }))
      return false
    }
  }, [])

  return useMemo(() => ({ state, loadStatement, generate }), [state, loadStatement, generate])
}
