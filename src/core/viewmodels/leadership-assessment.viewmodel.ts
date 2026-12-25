"use client"

import { useCallback, useMemo, useState } from "react"
import { leadershipRepository, onboardingRepository } from "../repositories"
import type {
  Assessment,
  AssessmentAnswer,
  AssessmentAttempt,
} from "../types/leadership/leadership"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

interface AssessmentState {
  assessment: Assessment | null
  attempt: AssessmentAttempt | null
  result: AssessmentAttempt | null
  isLoading: boolean
  isStarting: boolean
  isSaving: boolean
  isCompleting: boolean
  error: string | null
  validationErrors: ValidationErrors | null
  missingQuestionIds: number[] | null
}

export interface ILeadershipAssessmentViewModel {
  state: AssessmentState
  loadAssessment: () => Promise<void>
  loadResult: () => Promise<void>
  startAttempt: (answers?: AssessmentAnswer[]) => Promise<AssessmentAttempt | null>
  saveAnswers: (attemptId: number, answers: AssessmentAnswer[]) => Promise<boolean>
  complete: (attemptId: number) => Promise<AssessmentAttempt | null>
}

const initialState: AssessmentState = {
  assessment: null,
  attempt: null,
  result: null,
  isLoading: true,
  isStarting: false,
  isSaving: false,
  isCompleting: false,
  error: null,
  validationErrors: null,
  missingQuestionIds: null,
}

function errResponse(error: unknown): ApiErrorResponse | undefined {
  return (error as { response?: ApiErrorResponse }).response
}

/** Shared assessment viewmodel — assessment route, leadership overview, onboarding step 3. */
export function useLeadershipAssessmentViewModel(): ILeadershipAssessmentViewModel {
  const [state, setState] = useState<AssessmentState>(initialState)

  const loadAssessment = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await leadershipRepository.getAssessment()
      setState((p) => ({
        ...p,
        assessment: res.success && res.data ? res.data.assessment : null,
        isLoading: false,
      }))
    } catch (error) {
      const r = errResponse(error)
      setState((p) => ({
        ...p,
        isLoading: false,
        error: r?.status === 404 ? "No active assessment is available yet." : r?.message || "Failed to load assessment.",
      }))
    }
  }, [])

  const loadResult = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await leadershipRepository.getResult()
      setState((p) => ({ ...p, result: res.success && res.data ? res.data.result : null, isLoading: false }))
    } catch (error) {
      const r = errResponse(error)
      // 404 = no completed result yet → not an error, just an empty state.
      if (r?.status === 404) setState((p) => ({ ...p, result: null, isLoading: false }))
      else setState((p) => ({ ...p, isLoading: false, error: r?.message || "Failed to load result." }))
    }
  }, [])

  const startAttempt = useCallback(async (answers?: AssessmentAnswer[]): Promise<AssessmentAttempt | null> => {
    setState((p) => ({ ...p, isStarting: true, error: null, validationErrors: null, missingQuestionIds: null }))
    try {
      const res = await leadershipRepository.createAttempt(answers)
      if (res.success && res.data) {
        setState((p) => ({ ...p, attempt: res.data!.attempt, isStarting: false }))
        return res.data.attempt
      }
      setState((p) => ({ ...p, isStarting: false, error: res.message || "Could not start the assessment.", validationErrors: res.errors ?? null }))
      return null
    } catch (error) {
      const r = errResponse(error)
      setState((p) => ({ ...p, isStarting: false, error: r?.message || "Could not start the assessment.", validationErrors: r?.errors ?? null }))
      return null
    }
  }, [])

  const saveAnswers = useCallback(async (attemptId: number, answers: AssessmentAnswer[]): Promise<boolean> => {
    setState((p) => ({ ...p, isSaving: true, error: null }))
    try {
      const res = await leadershipRepository.saveAnswers(attemptId, answers)
      if (res.success && res.data) {
        setState((p) => ({ ...p, attempt: res.data!.attempt, isSaving: false }))
        return true
      }
      setState((p) => ({ ...p, isSaving: false, error: res.message || "Could not save your answers." }))
      return false
    } catch (error) {
      const r = errResponse(error)
      setState((p) => ({ ...p, isSaving: false, error: r?.message || "Could not save your answers." }))
      return false
    }
  }, [])

  const complete = useCallback(async (attemptId: number): Promise<AssessmentAttempt | null> => {
    setState((p) => ({ ...p, isCompleting: true, error: null, validationErrors: null, missingQuestionIds: null }))
    try {
      const res = await leadershipRepository.completeAttempt(attemptId)
      if (res.success && res.data) {
        const attempt = res.data.attempt
        setState((p) => ({ ...p, result: attempt, attempt, isCompleting: false }))
        // Advance onboarding now that the assessment is genuinely complete (best-effort).
        try {
          await onboardingRepository.completeStep("leadership_assessment")
        } catch {
          /* onboarding progress is non-critical here */
        }
        return attempt
      }
      setState((p) => ({ ...p, isCompleting: false, error: res.message || "Could not complete the assessment.", validationErrors: res.errors ?? null }))
      return null
    } catch (error) {
      const r = errResponse(error)
      const missing = (r?.errors as Record<string, unknown> | undefined)?.["missing_question_ids"]
      setState((p) => ({
        ...p,
        isCompleting: false,
        error: r?.message || "Could not complete the assessment.",
        validationErrors: r?.errors ?? null,
        missingQuestionIds: Array.isArray(missing) ? (missing as number[]) : null,
      }))
      return null
    }
  }, [])

  return useMemo(
    () => ({ state, loadAssessment, loadResult, startAttempt, saveAnswers, complete }),
    [state, loadAssessment, loadResult, startAttempt, saveAnswers, complete],
  )
}
