"use client"

import { useCallback, useMemo, useState } from "react"
import { coachingRepository } from "../repositories"
import type { CreatePublicInquiryRequest } from "../types/coaching/inquiry"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

interface PublicInquiryState {
  isSubmitting: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface IPublicInquiryViewModel {
  state: PublicInquiryState
  submit: (data: CreatePublicInquiryRequest) => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response

/** Public coaching inquiry submission (no auth). */
export function usePublicInquiryViewModel(): IPublicInquiryViewModel {
  const [state, setState] = useState<PublicInquiryState>({ isSubmitting: false, error: null, validationErrors: null })

  const submit = useCallback(async (data: CreatePublicInquiryRequest): Promise<boolean> => {
    setState({ isSubmitting: true, error: null, validationErrors: null })
    try {
      const res = await coachingRepository.submitPublicInquiry(data)
      if (res.success) {
        setState({ isSubmitting: false, error: null, validationErrors: null })
        return true
      }
      setState({ isSubmitting: false, error: res.message || "Could not send your message.", validationErrors: res.errors ?? null })
      return false
    } catch (e) {
      const r = errResponse(e)
      setState({ isSubmitting: false, error: r?.message || "Could not send your message.", validationErrors: r?.errors ?? null })
      return false
    }
  }, [])

  return useMemo(() => ({ state, submit }), [state, submit])
}
