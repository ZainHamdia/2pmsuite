import { useMemo } from "react"
import { apiClient } from "../api-client"
import { LOCAL } from "@/src/lib/api-config"
import type { ApiResponse } from "../types/common"
import type { BusinessModel, BusinessProfile, UpdateProfileRequest } from "../types/business/business"
import type { GenerateVisionBrandRequest, VisionBrandStatement } from "../types/business/vision-brand"
import type {
  BusinessPlan,
  CheckIn,
  CheckInRequest,
  GeneratePlanRequest,
  RegenerateRequest,
} from "../types/business/plan"
import type { FiveYearStrategy, GenerateStrategyRequest } from "../types/business/strategy"

type ProfileResponse = ApiResponse<{ profile: BusinessProfile }>
type ModelsResponse = ApiResponse<{ models: BusinessModel[] }>
type VisionBrandResponse = ApiResponse<{ statement: VisionBrandStatement | null }>
type PlanResponse = ApiResponse<{ plan: BusinessPlan }>
type CheckInResponse = ApiResponse<{ check_in: CheckIn; plan: BusinessPlan }>
type StrategyResponse = ApiResponse<{ strategy: FiveYearStrategy }>

/** Business profile, vision/brand, plans, and 5-year strategy. Calls same-origin BFF routes only. */
export class BusinessRepository {
  getProfile(): Promise<ProfileResponse> {
    return apiClient.get<ProfileResponse>(LOCAL.BUSINESS.PROFILE)
  }

  updateProfile(data: UpdateProfileRequest): Promise<ProfileResponse> {
    return apiClient.patch<ProfileResponse>(LOCAL.BUSINESS.PROFILE, data)
  }

  getModels(): Promise<ModelsResponse> {
    return apiClient.get<ModelsResponse>(LOCAL.BUSINESS.MODELS)
  }

  getVisionBrand(): Promise<VisionBrandResponse> {
    return apiClient.get<VisionBrandResponse>(LOCAL.BUSINESS.VISION_BRAND)
  }

  generateVisionBrand(data: GenerateVisionBrandRequest): Promise<VisionBrandResponse> {
    return apiClient.post<VisionBrandResponse>(LOCAL.BUSINESS.VISION_BRAND_GENERATE, data)
  }

  getCurrentPlan(): Promise<PlanResponse> {
    return apiClient.get<PlanResponse>(LOCAL.BUSINESS.PLANS_CURRENT)
  }

  generatePlan(data: GeneratePlanRequest): Promise<PlanResponse> {
    return apiClient.post<PlanResponse>(LOCAL.BUSINESS.PLANS_GENERATE, data)
  }

  getPlan(id: number): Promise<PlanResponse> {
    return apiClient.get<PlanResponse>(LOCAL.BUSINESS.PLAN(id))
  }

  submitCheckIn(id: number, data: CheckInRequest): Promise<CheckInResponse> {
    return apiClient.post<CheckInResponse>(LOCAL.BUSINESS.PLAN_CHECKINS(id), data)
  }

  regeneratePlan(id: number, data: RegenerateRequest): Promise<PlanResponse> {
    return apiClient.post<PlanResponse>(LOCAL.BUSINESS.PLAN_REGENERATE(id), data)
  }

  getFiveYearStrategy(): Promise<StrategyResponse> {
    return apiClient.get<StrategyResponse>(LOCAL.BUSINESS.FIVE_YEAR)
  }

  generateFiveYearStrategy(data: GenerateStrategyRequest): Promise<StrategyResponse> {
    return apiClient.post<StrategyResponse>(LOCAL.BUSINESS.FIVE_YEAR_GENERATE, data)
  }

  regenerateFiveYearStrategy(data: GenerateStrategyRequest): Promise<StrategyResponse> {
    return apiClient.post<StrategyResponse>(LOCAL.BUSINESS.FIVE_YEAR_REGENERATE, data)
  }
}

export const businessRepository = new BusinessRepository()

export function useBusinessRepository(): BusinessRepository {
  return useMemo(() => businessRepository, [])
}
