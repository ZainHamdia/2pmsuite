"use client"

import { useCallback, useMemo, useState } from "react"
import { trainingRepository } from "../repositories"
import type { TrainingPlan, TrainingStatus } from "../types/leadership/training"
import type { ApiErrorResponse } from "../types/common"

interface TrainingState {
  plan: TrainingPlan | null
  isLoading: boolean
  isGenerating: boolean
  updatingId: number | null
  reflectingId: number | null
  error: string | null
  generateError: string | null
}

export interface ILeadershipTrainingViewModel {
  state: TrainingState
  loadTraining: () => Promise<void>
  generatePlan: () => Promise<boolean>
  updateAssignment: (id: number, status: TrainingStatus) => Promise<boolean>
  addReflection: (id: number, reflection: string) => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response

/** Shared leadership-training viewmodel — training page + onboarding step 5. */
export function useLeadershipTrainingViewModel(): ILeadershipTrainingViewModel {
  const [state, setState] = useState<TrainingState>({
    plan: null,
    isLoading: true,
    isGenerating: false,
    updatingId: null,
    reflectingId: null,
    error: null,
    generateError: null,
  })

  const loadTraining = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await trainingRepository.getTraining()
      setState((p) => ({ ...p, plan: res.success && res.data ? res.data.training_plan : null, isLoading: false }))
    } catch (e) {
      setState((p) => ({ ...p, isLoading: false, error: errResponse(e)?.message || "Failed to load training." }))
    }
  }, [])

  const refresh = useCallback(async () => {
    try {
      const res = await trainingRepository.getTraining()
      if (res.success && res.data) setState((p) => ({ ...p, plan: res.data!.training_plan }))
    } catch {
      /* keep existing plan */
    }
  }, [])

  const generatePlan = useCallback(async (): Promise<boolean> => {
    setState((p) => ({ ...p, isGenerating: true, generateError: null }))
    try {
      const res = await trainingRepository.generatePlan()
      if (res.success && res.data) {
        setState((p) => ({ ...p, plan: res.data!.training_plan, isGenerating: false }))
        return true
      }
      setState((p) => ({ ...p, isGenerating: false, generateError: res.message || "Could not generate the plan." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, isGenerating: false, generateError: errResponse(e)?.message || "Could not generate the plan." }))
      return false
    }
  }, [])

  const updateAssignment = useCallback(
    async (id: number, status: TrainingStatus): Promise<boolean> => {
      setState((p) => ({ ...p, updatingId: id, error: null }))
      try {
        const res = await trainingRepository.updateAssignment(id, { status })
        if (res.success) {
          await refresh()
          setState((p) => ({ ...p, updatingId: null }))
          return true
        }
        setState((p) => ({ ...p, updatingId: null, error: res.message || "Could not update." }))
        return false
      } catch (e) {
        setState((p) => ({ ...p, updatingId: null, error: errResponse(e)?.message || "Could not update." }))
        return false
      }
    },
    [refresh],
  )

  const addReflection = useCallback(
    async (id: number, reflection: string): Promise<boolean> => {
      setState((p) => ({ ...p, reflectingId: id, error: null }))
      try {
        const res = await trainingRepository.addReflection(id, reflection)
        if (res.success) {
          await refresh()
          setState((p) => ({ ...p, reflectingId: null }))
          return true
        }
        setState((p) => ({ ...p, reflectingId: null, error: res.message || "Could not save reflection." }))
        return false
      } catch (e) {
        setState((p) => ({ ...p, reflectingId: null, error: errResponse(e)?.message || "Could not save reflection." }))
        return false
      }
    },
    [refresh],
  )

  return useMemo(
    () => ({ state, loadTraining, generatePlan, updateAssignment, addReflection }),
    [state, loadTraining, generatePlan, updateAssignment, addReflection],
  )
}
