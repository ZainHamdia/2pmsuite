import { useMemo } from "react"
import { apiClient } from "../api-client"
import { LOCAL } from "@/src/lib/api-config"
import type { ApiResponse } from "../types/common"
import type {
  CoachInquiry,
  CreateLeaderInquiryRequest,
  CreatePublicInquiryRequest,
} from "../types/coaching/inquiry"

type InquiriesResponse = ApiResponse<{ inquiries: CoachInquiry[] }>
type InquiryResponse = ApiResponse<{ inquiry: CoachInquiry }>

/** Coaching inquiries. Leader endpoints are authed; the public submit needs no auth. */
export class CoachingRepository {
  getInquiries(): Promise<InquiriesResponse> {
    return apiClient.get<InquiriesResponse>(LOCAL.COACHING.INQUIRIES)
  }

  submitLeaderInquiry(data: CreateLeaderInquiryRequest): Promise<InquiryResponse> {
    return apiClient.post<InquiryResponse>(LOCAL.COACHING.INQUIRIES, data)
  }

  submitPublicInquiry(data: CreatePublicInquiryRequest): Promise<InquiryResponse> {
    return apiClient.post<InquiryResponse>(LOCAL.COACHING.PUBLIC_INQUIRIES, data)
  }
}

export const coachingRepository = new CoachingRepository()

export function useCoachingRepository(): CoachingRepository {
  return useMemo(() => coachingRepository, [])
}
