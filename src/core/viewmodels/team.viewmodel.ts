"use client"

import { useCallback, useMemo, useState } from "react"
import { teamRepository } from "../repositories"
import type { Invite, TeamMember, TeamMemberCategory } from "../types/team/team"
import type { CreateTeamGoalRequest, TeamGoal, UpdateTeamGoalRequest } from "../types/team/team-goals"
import type { AttributeType, CreateAttributeRequest, TeamAttribute } from "../types/team/attributes"
import type { CultureOptions, TeamCultureAssessment, UpdateCultureRequest } from "../types/team/culture"
import type { OrgChartNode } from "../types/team/org-chart"
import type { TeamSummary } from "../types/team/summary"
import type { ApiErrorResponse } from "../types/common"

const EMPTY_OPTIONS: CultureOptions = { culture: [], meeting_cadence: [], review_cadence: [] }

interface TeamState {
  members: TeamMember[]
  categories: TeamMemberCategory[]
  teamGoals: TeamGoal[]
  attributes: TeamAttribute[]
  culture: TeamCultureAssessment | null
  cultureOptions: CultureOptions
  orgChart: OrgChartNode[]
  summary: TeamSummary | null
  isLoading: boolean
  error: string | null
  isGenerating: boolean
  generateError: string | null
  invitingId: number | null
  archivingId: number | null
  cultureSaving: boolean
  goalSaving: boolean
  attrAdding: AttributeType | null
  attrDeleting: number | null
}

export interface ITeamViewModel {
  state: TeamState
  load: () => Promise<void>
  inviteMember: (id: number) => Promise<boolean>
  archiveMember: (id: number) => Promise<boolean>
  addTeamGoal: (data: CreateTeamGoalRequest) => Promise<boolean>
  editTeamGoal: (id: number, data: UpdateTeamGoalRequest) => Promise<boolean>
  archiveTeamGoal: (id: number) => Promise<boolean>
  addAttribute: (data: CreateAttributeRequest) => Promise<boolean>
  removeAttribute: (id: number) => Promise<boolean>
  saveCulture: (data: UpdateCultureRequest) => Promise<boolean>
  generateSummary: () => Promise<boolean>
}

const errResponse = (e: unknown): ApiErrorResponse | undefined => (e as { response?: ApiErrorResponse }).response
const aiOrMessage = (r?: ApiErrorResponse, fallback?: string) => r?.errors?.ai?.[0] || r?.message || fallback

/** Shared overview viewmodel — GET /team bootstrap + collective mutations. */
export function useTeamViewModel(): ITeamViewModel {
  const [state, setState] = useState<TeamState>({
    members: [], categories: [], teamGoals: [], attributes: [], culture: null, cultureOptions: EMPTY_OPTIONS,
    orgChart: [], summary: null, isLoading: true, error: null, isGenerating: false, generateError: null,
    invitingId: null, archivingId: null, cultureSaving: false, goalSaving: false, attrAdding: null, attrDeleting: null,
  })

  const load = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true, error: null }))
    try {
      const [teamRes, cultureRes] = await Promise.all([
        teamRepository.getTeam(),
        teamRepository.getCulture().catch(() => null),
      ])
      const t = teamRes.success ? teamRes.data : undefined
      setState((p) => ({
        ...p,
        members: t?.members ?? [],
        categories: t?.categories ?? [],
        teamGoals: t?.team_goals ?? [],
        attributes: t?.attributes ?? [],
        culture: t?.culture ?? null,
        cultureOptions: cultureRes?.success && cultureRes.data ? cultureRes.data.options : EMPTY_OPTIONS,
        orgChart: t?.org_chart ?? [],
        summary: t?.summary ?? null,
        isLoading: false,
      }))
    } catch (e) {
      setState((p) => ({ ...p, isLoading: false, error: errResponse(e)?.message || "Failed to load your team." }))
    }
  }, [])

  const replaceMember = (m: TeamMember) => setState((p) => ({ ...p, members: p.members.map((x) => (x.id === m.id ? m : x)) }))

  const inviteMember = useCallback(async (id: number): Promise<boolean> => {
    setState((p) => ({ ...p, invitingId: id, error: null }))
    try {
      const res = await teamRepository.inviteMember(id)
      if (res.success && res.data) {
        replaceMember(res.data.member)
        setState((p) => ({ ...p, invitingId: null }))
        return true
      }
      setState((p) => ({ ...p, invitingId: null, error: res.message || "Could not send the invite." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, invitingId: null, error: errResponse(e)?.message || "Could not send the invite." }))
      return false
    }
  }, [])

  const archiveMember = useCallback(async (id: number): Promise<boolean> => {
    setState((p) => ({ ...p, archivingId: id, error: null }))
    try {
      const res = await teamRepository.archiveMember(id)
      if (res.success && res.data) {
        replaceMember(res.data.member)
        setState((p) => ({ ...p, archivingId: null }))
        return true
      }
      setState((p) => ({ ...p, archivingId: null, error: res.message || "Could not archive the member." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, archivingId: null, error: errResponse(e)?.message || "Could not archive the member." }))
      return false
    }
  }, [])

  const addTeamGoal = useCallback(async (data: CreateTeamGoalRequest): Promise<boolean> => {
    setState((p) => ({ ...p, goalSaving: true, error: null }))
    try {
      const res = await teamRepository.createTeamGoal(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, teamGoals: [...p.teamGoals, res.data!.goal], goalSaving: false }))
        return true
      }
      setState((p) => ({ ...p, goalSaving: false, error: res.message || "Could not save the goal." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, goalSaving: false, error: errResponse(e)?.message || "Could not save the goal." }))
      return false
    }
  }, [])

  const patchTeamGoal = useCallback(async (id: number, data: UpdateTeamGoalRequest): Promise<boolean> => {
    setState((p) => ({ ...p, goalSaving: true, error: null }))
    try {
      const res = await teamRepository.updateTeamGoal(id, data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, teamGoals: p.teamGoals.map((g) => (g.id === id ? res.data!.goal : g)), goalSaving: false }))
        return true
      }
      setState((p) => ({ ...p, goalSaving: false, error: res.message || "Could not update the goal." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, goalSaving: false, error: errResponse(e)?.message || "Could not update the goal." }))
      return false
    }
  }, [])

  const editTeamGoal = useCallback((id: number, data: UpdateTeamGoalRequest) => patchTeamGoal(id, data), [patchTeamGoal])
  const archiveTeamGoal = useCallback((id: number) => patchTeamGoal(id, { status: "archived" }), [patchTeamGoal])

  const addAttribute = useCallback(async (data: CreateAttributeRequest): Promise<boolean> => {
    setState((p) => ({ ...p, attrAdding: data.type, error: null }))
    try {
      const res = await teamRepository.createAttribute(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, attributes: [...p.attributes, res.data!.attribute], attrAdding: null }))
        return true
      }
      setState((p) => ({ ...p, attrAdding: null, error: res.message || "Could not add." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, attrAdding: null, error: errResponse(e)?.message || "Could not add." }))
      return false
    }
  }, [])

  const removeAttribute = useCallback(async (id: number): Promise<boolean> => {
    setState((p) => ({ ...p, attrDeleting: id, error: null }))
    try {
      const res = await teamRepository.deleteAttribute(id)
      if (res.success) {
        setState((p) => ({ ...p, attributes: p.attributes.filter((a) => a.id !== id), attrDeleting: null }))
        return true
      }
      setState((p) => ({ ...p, attrDeleting: null, error: res.message || "Could not remove." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, attrDeleting: null, error: errResponse(e)?.message || "Could not remove." }))
      return false
    }
  }, [])

  const saveCulture = useCallback(async (data: UpdateCultureRequest): Promise<boolean> => {
    setState((p) => ({ ...p, cultureSaving: true, error: null }))
    try {
      const res = await teamRepository.updateCulture(data)
      if (res.success && res.data) {
        setState((p) => ({ ...p, culture: res.data!.assessment, cultureSaving: false }))
        return true
      }
      setState((p) => ({ ...p, cultureSaving: false, error: res.message || "Could not save culture." }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, cultureSaving: false, error: errResponse(e)?.message || "Could not save culture." }))
      return false
    }
  }, [])

  const generateSummary = useCallback(async (): Promise<boolean> => {
    setState((p) => ({ ...p, isGenerating: true, generateError: null }))
    try {
      const res = await teamRepository.generateSummary()
      if (res.success && res.data) {
        setState((p) => ({ ...p, summary: res.data!.summary, isGenerating: false }))
        return true
      }
      setState((p) => ({ ...p, isGenerating: false, generateError: aiOrMessage(undefined, res.message || "Generation failed.") }))
      return false
    } catch (e) {
      setState((p) => ({ ...p, isGenerating: false, generateError: aiOrMessage(errResponse(e), "Generation failed. Please try again.") }))
      return false
    }
  }, [])

  return useMemo(
    () => ({ state, load, inviteMember, archiveMember, addTeamGoal, editTeamGoal, archiveTeamGoal, addAttribute, removeAttribute, saveCulture, generateSummary }),
    [state, load, inviteMember, archiveMember, addTeamGoal, editTeamGoal, archiveTeamGoal, addAttribute, removeAttribute, saveCulture, generateSummary],
  )
}
