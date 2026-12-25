"use client"

import { useCallback, useMemo, useState } from "react"
import { coachingRepository } from "../repositories"
import type { CoachInquiry, CreateLeaderInquiryRequest } from "../types/coaching/inquiry"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

interface InquiriesState {
  inquiries: CoachInquiry[]
  isLoading: boolean
  isSubmitting: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface ICoachInquiriesViewModel {
  state: InquiriesState
  loadInquiries: () => Promise<void>
  submit: (data: CreateLeaderInquiryRequest) => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response

/** Leader coaching inquiries — list + submit (identity comes from the token). */
export function useCoachInquiriesViewModel(): ICoachInquiriesViewModel {
  const [state, setState] = useState<InquiriesState>({
    inquiries: [], isLoading: true, isSubmitting: false, error: null, validationErrors: null,
  })

  const loadInquiries = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await coachingRepository.getInquiries()
      setState((p) => ({ ...p, inquiries: res.success && res.data ? res.data.inquiries : [], isLoading: false }))
    } catch (e) {
      setState((p) => ({ ...p, isLoading: false, error: errResponse(e)?.message || "Failed to load your inquiries." }))
    }
  }, [])

  const submit = useCallback(async (data: CreateLeaderInquiryRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isSubmitting: true, error: null, validationErrors: null }))
    try {
      const res = await coachingRepository.submitLeaderInquiry(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, inquiries: [res.data!.inquiry, ...p.inquiries], isSubmitting: false }))
        return true
      }
      setState((p) => ({ ...p, isSubmitting: false, error: res.message || "Could not send.", validationErrors: res.errors ?? null }))
      return false
    } catch (e) {
      const r = errResponse(e)
      setState((p) => ({ ...p, isSubmitting: false, error: r?.message || "Could not send.", validationErrors: r?.errors ?? null }))
      return false
    }
  }, [])

  return useMemo(() => ({ state, loadInquiries, submit }), [state, loadInquiries, submit])
}
