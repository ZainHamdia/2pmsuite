"use client"

import { useCallback, useMemo, useState } from "react"
import { teamRepository } from "../repositories"
import type {
  CreateMemberGoalRequest,
  CreateMemberRequest,
  TeamMember,
  TeamMemberCategory,
  UpdateMemberGoalRequest,
  UpdateMemberRequest,
} from "../types/team/team"
import type { ApiErrorResponse, ValidationErrors } from "../types/common"

interface MemberState {
  member: TeamMember | null
  categories: TeamMemberCategory[]
  isLoading: boolean
  isSaving: boolean
  goalSaving: boolean
  error: string | null
  validationErrors: ValidationErrors | null
}

export interface ITeamMemberViewModel {
  state: MemberState
  loadCategories: () => Promise<void>
  loadMember: (id: number) => Promise<void>
  create: (data: CreateMemberRequest) => Promise<TeamMember | null>
  update: (id: number, data: UpdateMemberRequest) => Promise<boolean>
  addGoal: (id: number, data: CreateMemberGoalRequest) => Promise<boolean>
  updateGoal: (id: number, goal: number, data: UpdateMemberGoalRequest) => Promise<boolean>
  archiveGoal: (id: number, goal: number) => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response

/** Shared single-member viewmodel — Add/Edit pages + member-goal management. */
export function useTeamMemberViewModel(): ITeamMemberViewModel {
  const [state, setState] = useState<MemberState>({
    member: null, categories: [], isLoading: true, isSaving: false, goalSaving: false, error: null, validationErrors: null,
  })

  const loadCategories = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const res = await teamRepository.getTeam()
      setState((p) => ({ ...p, categories: res.success && res.data ? res.data.categories : [], isLoading: false }))
    } catch (e) {
      setState((p) => ({ ...p, isLoading: false, error: errResponse(e)?.message || "Failed to load." }))
    }
  }, [])

  const loadMember = useCallback(async (id: number) => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const [memberRes, teamRes] = await Promise.all([teamRepository.getMember(id), teamRepository.getTeam().catch(() => null)])
      setState((p) => ({
        ...p,
        member: memberRes.success && memberRes.data ? memberRes.data.member : null,
        categories: teamRes?.success && teamRes.data ? teamRes.data.categories : [],
        isLoading: false,
      }))
    } catch (e) {
      const r = errResponse(e)
      setState((p) => ({ ...p, isLoading: false, error: r?.status === 404 ? "Team member not found." : r?.message || "Failed to load member." }))
    }
  }, [])

  const create = useCallback(async (data: CreateMemberRequest): Promise<TeamMember | null> => {
    setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
    try {
      const res = await teamRepository.createMember(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, isSaving: false }))
        return res.data.member
      }
      setState((p) => ({ ...p, isSaving: false, error: res.message || "Could not create member.", validationErrors: res.errors ?? null }))
      return null
    } catch (e) {
      const r = errResponse(e)
      setState((p) => ({ ...p, isSaving: false, error: r?.message || "Could not create member.", validationErrors: r?.errors ?? null }))
      return null
    }
  }, [])

  const update = useCallback(async (id: number, data: UpdateMemberRequest): Promise<boolean> => {
    setState((p) => ({ ...p, isSaving: true, error: null, validationErrors: null }))
    try {
      const res = await teamRepository.updateMember(id, data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, member: res.data!.member, isSaving: false }))
        return true
      }
      setState((p) => ({ ...p, isSaving: false, error: res.message || "Could not update member.", validationErrors: res.errors ?? null }))
      return false
    } catch (e) {
      const r = errResponse(e)
      setState((p) => ({ ...p, isSaving: false, error: r?.message || "Could not update member.", validationErrors: r?.errors ?? null }))
      return false
    }
  }, [])

  const setGoals = (mutate: (goals: TeamMember["assigned_goals"]) => TeamMember["assigned_goals"]) =>
    setState((p) => ({ ...p, member: p.member ? { ...p.member, assigned_goals: mutate(p.member.assigned_goals) } : p.member }))

  const addGoal = useCallback(async (id: number, data: CreateMemberGoalRequest): Promise<boolean> => {
    setState((p) => ({ ...p, goalSaving: true, error: null }))
    try {
      const res = await teamRepository.createMemberGoal(id, data)
      if (res.success && res.data) {
        const goal = res.data.goal
        setGoals((gs) => [...gs, goal])
        setState((p) => ({ ...p, goalSaving: false }))
        return true
      }
      setState((p) => ({ ...p, goalSaving: false, error: res.message || "Could not add goal." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, goalSaving: false, error: errResponse(e)?.message || "Could not add goal." }))
      return false
    }
  }, [])

  const patchGoal = useCallback(async (id: number, goal: number, data: UpdateMemberGoalRequest): Promise<boolean> => {
    setState((p) => ({ ...p, goalSaving: true, error: null }))
    try {
      const res = await teamRepository.updateMemberGoal(id, goal, data)
      if (res.success && res.data) {
        const updated = res.data.goal
        setGoals((gs) => gs.map((g) => (g.id === goal ? updated : g)))
        setState((p) => ({ ...p, goalSaving: false }))
        return true
      }
      setState((p) => ({ ...p, goalSaving: false, error: res.message || "Could not update goal." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, goalSaving: false, error: errResponse(e)?.message || "Could not update goal." }))
      return false
    }
  }, [])

  const updateGoal = useCallback((id: number, goal: number, data: UpdateMemberGoalRequest) => patchGoal(id, goal, data), [patchGoal])
  const archiveGoal = useCallback((id: number, goal: number) => patchGoal(id, goal, { status: "archived" }), [patchGoal])

  return useMemo(
    () => ({ state, loadCategories, loadMember, create, update, addGoal, updateGoal, archiveGoal }),
    [state, loadCategories, loadMember, create, update, addGoal, updateGoal, archiveGoal],
  )
}
