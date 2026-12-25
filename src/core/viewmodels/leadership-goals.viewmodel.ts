"use client"

import { useCallback, useMemo, useState } from "react"
import { leadershipRepository } from "../repositories"
import type { FocusArea } from "../types/leadership/leadership"
import type {
  CreateGoalRequest,
  CreateGoalUpdateRequest,
  GoalsProgress,
  LeadershipGoal,
  UpdateGoalRequest,
} from "../types/leadership/goals"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

interface GoalsState {
  focusAreas: FocusArea[]
  goals: LeadershipGoal[]
  progress: GoalsProgress | null
  isLoading: boolean
  isLoadingFocus: boolean
  isSaving: boolean
  creatingFocusId: number | null
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface ILeadershipGoalsViewModel {
  state: GoalsState
  loadFocusAreas: () => Promise<void>
  loadGoals: () => Promise<void>
  createGoal: (data: CreateGoalRequest) => Promise<boolean>
  createGoalFromFocusArea: (focusAreaId: number) => Promise<boolean>
  updateGoal: (id: number, data: UpdateGoalRequest) => Promise<boolean>
  addUpdate: (id: number, data: CreateGoalUpdateRequest) => Promise<boolean>
  archiveGoal: (id: number) => Promise<boolean>
  clearErrors: () => void
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response

/** Shared leadership-goals viewmodel — goals page + onboarding step 4. */
export function useLeadershipGoalsViewModel(): ILeadershipGoalsViewModel {
  const [state, setState] = useState<GoalsState>({
    focusAreas: [],
    goals: [],
    progress: null,
    isLoading: true,
    isLoadingFocus: true,
    isSaving: false,
    creatingFocusId: null,
    error: null,
    validationErrors: null,
  })

  const loadFocusAreas = useCallback(async () => {
    setState((p) => ({ ...p, isLoadingFocus: true }))
    try {
      const res = await leadershipRepository.getFocusAreas()
      setState((p) => ({ ...p, focusAreas: res.success && res.data ? res.data.focus_areas : [], isLoadingFocus: false }))
    } catch (e) {
      setState((p) => ({ ...p, isLoadingFocus: false, error: errResponse(e)?.message || "Failed to load focus areas." }))
    }
  }, [])

  const loadGoals = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true }))
    try {
      const res = await leadershipRepository.getGoals()
      setState((p) => ({
        ...p,
        goals: res.success && res.data ? res.data.goals : [],
        progress: res.success && res.data ? res.data.progress : null,
        isLoading: false,
      }))
    } catch (e) {
      setState((p) => ({ ...p, isLoading: false, error: errResponse(e)?.message || "Failed to load goals." }))
    }
  }, [])

  const refresh = useCallback(async () => {
    try {
      const res = await leadershipRepository.getGoals()
      if (res.success && res.data) setState((p) => ({ ...p, goals: res.data!.goals, progress: res.data!.progress }))
    } catch {
      /* keep existing list */
    }
  }, [])

  const createGoal = useCallback(
    async (data: CreateGoalRequest): Promise<boolean> => {
      setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
      try {
        const res = await leadershipRepository.createGoal(data)
        if (res.success && res.data) {
          await refresh()
          setState((p) => ({ ...p, isSaving: false }))
          return true
        }
        setState((p) => ({ ...p, isSaving: false, error: res.message || "Could not create goal.", validationErrors: res.errors ?? null }))
        return false
      } catch (e) {
        const r = errResponse(e)
        setState((p) => ({ ...p, isSaving: false, error: r?.message || "Could not create goal.", validationErrors: r?.errors ?? null }))
        return false
      }
    },
    [refresh],
  )

  const createGoalFromFocusArea = useCallback(
    async (focusAreaId: number): Promise<boolean> => {
      setState((p) => ({ ...p, creatingFocusId: focusAreaId, error: null }))
      try {
        const res = await leadershipRepository.createGoal({ focus_area_id: focusAreaId })
        if (res.success && res.data) {
          await refresh()
          setState((p) => ({ ...p, creatingFocusId: null }))
          return true
        }
        setState((p) => ({ ...p, creatingFocusId: null, error: res.message || "Could not create goal." }))
        return false
      } catch (e) {
        setState((p) => ({ ...p, creatingFocusId: null, error: errResponse(e)?.message || "Could not create goal." }))
        return false
      }
    },
    [refresh],
  )

  const mutate = useCallback(
    async (fn: () => Promise<{ success: boolean; message?: string; errors?: ValidationErrors | null }>): Promise<boolean> => {
      setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
      try {
        const res = await fn()
        if (res.success) {
          await refresh()
          setState((p) => ({ ...p, isSaving: false }))
          return true
        }
        setState((p) => ({ ...p, isSaving: false, error: res.message || "Update failed.", validationErrors: res.errors ?? null }))
        return false
      } catch (e) {
        const r = errResponse(e)
        setState((p) => ({ ...p, isSaving: false, error: r?.message || "Update failed.", validationErrors: r?.errors ?? null }))
        return false
      }
    },
    [refresh],
  )

  const updateGoal = useCallback((id: number, data: UpdateGoalRequest) => mutate(() => leadershipRepository.updateGoal(id, data)), [mutate])
  const addUpdate = useCallback((id: number, data: CreateGoalUpdateRequest) => mutate(() => leadershipRepository.addGoalUpdate(id, data)), [mutate])
  const archiveGoal = useCallback((id: number) => mutate(() => leadershipRepository.updateGoal(id, { status: "archived" })), [mutate])

  const clearErrors = useCallback(() => setState((p) => ({ ...p, error: null, validationErrors: null })), [])

  return useMemo(
    () => ({ state, loadFocusAreas, loadGoals, createGoal, createGoalFromFocusArea, updateGoal, addUpdate, archiveGoal, clearErrors }),
    [state, loadFocusAreas, loadGoals, createGoal, createGoalFromFocusArea, updateGoal, addUpdate, archiveGoal, clearErrors],
  )
}
