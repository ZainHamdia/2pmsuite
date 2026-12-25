import { useMemo } from "react"
import { apiClient } from "../api-client"
import { LOCAL } from "@/src/lib/api-config"
import type { ApiResponse } from "../types/common"
import type {
  CompleteStepRequest,
  Onboarding,
  UpdateOnboardingRequest,
} from "../types/onboarding/onboarding"

type OnboardingResponse = ApiResponse<{ onboarding: Onboarding }>

/** Onboarding progress. Calls same-origin BFF routes only. */
export class OnboardingRepository {
  getOnboarding(): Promise<OnboardingResponse> {
    return apiClient.get<OnboardingResponse>(LOCAL.ONBOARDING.SHOW)
  }

  updateOnboarding(data: UpdateOnboardingRequest): Promise<OnboardingResponse> {
    return apiClient.patch<OnboardingResponse>(LOCAL.ONBOARDING.SHOW, data)
  }

  completeStep(data: CompleteStepRequest): Promise<OnboardingResponse> {
    return apiClient.post<OnboardingResponse>(LOCAL.ONBOARDING.COMPLETE_STEP, data)
  }
}

export const onboardingRepository = new OnboardingRepository()

export function useOnboardingRepository(): OnboardingRepository {
  return useMemo(() => onboardingRepository, [])
}
