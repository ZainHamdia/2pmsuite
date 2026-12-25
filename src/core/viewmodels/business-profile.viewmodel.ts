"use client"

import { useCallback, useMemo, useState } from "react"
import { businessRepository, leaderRepository } from "../repositories"
import type { BusinessModel, BusinessProfile, UpdateProfileRequest } from "../types/business/business"
import type { PlanStatus } from "../types/business/plan"
import type { StrategyStatus } from "../types/business/strategy"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

/** Section presence/status for the overview nav cards. */
export interface BusinessSections {
  visionBrandSet: boolean
  planStatus: PlanStatus | null
  strategyStatus: StrategyStatus | null
}

interface ProfileState {
  profile: BusinessProfile | null
  models: BusinessModel[]
  businessName: string
  sections: BusinessSections | null
  isLoading: boolean
  isSaving: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface IBusinessProfileViewModel {
  state: ProfileState
  load: () => Promise<void>
  loadSections: () => Promise<void>
  updateProfile: (data: UpdateProfileRequest) => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response

/** Shared business-profile viewmodel — overview edit dialog + business-model page. */
export function useBusinessProfileViewModel(): IBusinessProfileViewModel {
  const [state, setState] = useState<ProfileState>({
    profile: null,
    models: [],
    businessName: "",
    sections: null,
    isLoading: true,
    isSaving: false,
    error: null,
    validationErrors: null,
  })

  const load = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const [profileRes, modelsRes, leaderRes] = await Promise.all([
        businessRepository.getProfile(),
        businessRepository.getModels(),
        leaderRepository.getProfile().catch(() => null),
      ])
      setState((p) => ({
        ...p,
        profile: profileRes.success && profileRes.data ? profileRes.data.profile : null,
        models: modelsRes.success && modelsRes.data ? modelsRes.data.models : [],
        businessName: leaderRes?.success && leaderRes.data ? leaderRes.data.profile.business_name ?? "" : "",
        isLoading: false,
      }))
    } catch (e) {
      setState((p) => ({ ...p, isLoading: false, error: errResponse(e)?.message || "Failed to load business profile." }))
    }
  }, [])

  const loadSections = useCallback(async () => {
    const [statement, planStatus, strategyStatus] = await Promise.all([
      businessRepository.getVisionBrand().then((r) => (r.success ? r.data?.statement ?? null : null)).catch(() => null),
      businessRepository.getCurrentPlan().then((r) => (r.success && r.data ? r.data.plan.status : null)).catch(() => null),
      businessRepository.getFiveYearStrategy().then((r) => (r.success && r.data ? r.data.strategy.status : null)).catch(() => null),
    ])
    setState((p) => ({ ...p, sections: { visionBrandSet: !!statement, planStatus, strategyStatus } }))
  }, [])

  const updateProfile = useCallback(async (data: UpdateProfileRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
    try {
      const res = await businessRepository.updateProfile(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, profile: res.data!.profile, isSaving: false }))
        return true
      }
      setState((p) => ({ ...p, isSaving: false, error: res.message || "Could not save.", validationErrors: res.errors ?? null }))
      return false
    } catch (e) {
      const r = errResponse(e)
      setState((p) => ({ ...p, isSaving: false, error: r?.message || "Could not save.", validationErrors: r?.errors ?? null }))
      return false
    }
  }, [])

  return useMemo(() => ({ state, load, loadSections, updateProfile }), [state, load, loadSections, updateProfile])
}
