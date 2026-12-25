import { useMemo } from "react"
import { apiClient } from "../api-client"
import { LOCAL } from "@/src/lib/api-config"
import type { ApiResponse } from "../types/common"
import type {
  CreatePartnerRequest,
  LeaderProfile,
  Partner,
  UpdateLeaderProfileRequest,
  UpdatePartnerRequest,
} from "../types/leader/leader"

type ProfileResponse = ApiResponse<{ profile: LeaderProfile }>
type PartnersResponse = ApiResponse<{ partners: Partner[] }>
type PartnerResponse = ApiResponse<{ partner: Partner }>

/** Leader profile + partner records. Calls same-origin BFF routes only. */
export class LeaderRepository {
  getProfile(): Promise<ProfileResponse> {
    return apiClient.get<ProfileResponse>(LOCAL.LEADER.PROFILE)
  }

  updateProfile(data: UpdateLeaderProfileRequest): Promise<ProfileResponse> {
    return apiClient.patch<ProfileResponse>(LOCAL.LEADER.PROFILE, data)
  }

  getPartners(): Promise<PartnersResponse> {
    return apiClient.get<PartnersResponse>(LOCAL.LEADER.PARTNERS)
  }

  createPartner(data: CreatePartnerRequest): Promise<PartnerResponse> {
    return apiClient.post<PartnerResponse>(LOCAL.LEADER.PARTNERS, data)
  }

  updatePartner(id: number, data: UpdatePartnerRequest): Promise<PartnerResponse> {
    return apiClient.patch<PartnerResponse>(LOCAL.LEADER.PARTNER(id), data)
  }

  deletePartner(id: number): Promise<ApiResponse> {
    return apiClient.delete<ApiResponse>(LOCAL.LEADER.PARTNER(id))
  }
}

export const leaderRepository = new LeaderRepository()

export function useLeaderRepository(): LeaderRepository {
  return useMemo(() => leaderRepository, [])
}
