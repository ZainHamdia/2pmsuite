"use client"

import { useCallback, useMemo, useState } from "react"
import {
  authRepository,
  businessRepository,
  coachingRepository,
  leadershipRepository,
  onboardingRepository,
  teamRepository,
  trainingRepository,
} from "../repositories"
import type { ApiResponse } from "../types/common"
import type { User } from "../types/auth/auth"
import type { Onboarding } from "../types/onboarding/onboarding"
import type { AssessmentAttempt } from "../types/leadership/leadership"
import type { GoalsProgress, LeadershipGoal } from "../types/leadership/goals"
import type { TrainingProgress } from "../types/leadership/training"
import type { BusinessPlan } from "../types/business/plan"
import type { TeamBootstrap } from "../types/team/bootstrap"
import type { CoachInquiry } from "../types/coaching/inquiry"

/** The single clearest next step for the leader. */
export interface RecommendedAction {
  label: string
  reason: string
  route: string
}

interface DashboardData {
  user: User | null
  onboarding: Onboarding | null
  assessment: AssessmentAttempt | null
  goalsProgress: GoalsProgress | null
  goals: LeadershipGoal[]
  training: TrainingProgress | null
  plan: BusinessPlan | null
  team: TeamBootstrap | null
  inquiries: CoachInquiry[] | null
}

interface DashboardState extends DashboardData {
  recommendedAction: RecommendedAction
  isLoading: boolean
  notLeader: boolean
}

export interface IDashboardViewModel {
  state: DashboardState
  load: () => Promise<void>
}

/** Unwrap a settled ApiResponse → its data, or null (404 / any rejection / failure). */
function data<T>(r: PromiseSettledResult<ApiResponse<T>>): T | null {
  return r.status === "fulfilled" && r.value.success && r.value.data ? r.value.data : null
}

const FALLBACK: RecommendedAction = {
  label: "Review your current plan",
  reason: "Keep your operating plan and priorities moving.",
  route: "/dashboard/business",
}

/** Priority order from docs/phase9.md §"Recommended Next Action Logic". */
function computeAction(d: DashboardData): RecommendedAction {
  if (d.onboarding && d.onboarding.status !== "complete")
    return { label: "Continue onboarding", reason: "Finish setting up your account to unlock the full platform.", route: "/onboarding" }
  if (!d.assessment)
    return { label: "Take leadership assessment", reason: "Discover your dominant style and focus areas.", route: "/dashboard/leadership/assessment" }
  if (!d.goalsProgress || d.goalsProgress.total === 0)
    return { label: "Create leadership goals", reason: "Turn your assessment into measurable goals.", route: "/dashboard/leadership/goals" }
  if (!d.training || d.training.status === "needs_setup")
    return { label: "Generate training plan", reason: "Build a personalized training plan from your assessment.", route: "/dashboard/leadership/training" }
  if (!d.plan)
    return { label: "Create business plan", reason: "Generate a flexible-cycle operating plan.", route: "/dashboard/business" }
  const members = (d.team?.members ?? []).filter((m) => m.status !== "archived")
  if (members.length === 0)
    return { label: "Add team members", reason: "Start building and coaching your team.", route: "/dashboard/team" }
  if (members.length > 0 && !d.team?.summary)
    return { label: "Generate team summary", reason: "Your team is set up — generate a coaching summary.", route: "/dashboard/team" }
  if ((d.inquiries ?? []).some((i) => i.status === "open" || i.status === "in_progress"))
    return { label: "Review coaching inquiries", reason: "You have open coaching conversations.", route: "/dashboard/coaching" }
  return FALLBACK
}

const EMPTY: DashboardData = {
  user: null, onboarding: null, assessment: null, goalsProgress: null, goals: [], training: null, plan: null, team: null, inquiries: null,
}

/** Composes the leader dashboard from 8 existing APIs (Promise.allSettled; 404 → empty). */
export function useDashboardViewModel(): IDashboardViewModel {
  const [state, setState] = useState<DashboardState>({ ...EMPTY, recommendedAction: FALLBACK, isLoading: true, notLeader: false })

  const load = useCallback(async () => {
    setState((p) => ({ ...p, isLoading: true }))
    const [meR, obR, asR, goR, trR, plR, teR, inR] = await Promise.allSettled([
      authRepository.getMe(),
      onboardingRepository.getOnboarding(),
      leadershipRepository.getResult(),
      leadershipRepository.getGoals(),
      trainingRepository.getTraining(),
      businessRepository.getCurrentPlan(),
      teamRepository.getTeam(),
      coachingRepository.getInquiries(),
    ])

    const goalsData = data(goR)
    const d: DashboardData = {
      user: data(meR)?.user ?? null,
      onboarding: data(obR)?.onboarding ?? null,
      assessment: data(asR)?.result ?? null,
      goalsProgress: goalsData?.progress ?? null,
      goals: goalsData?.goals ?? [],
      training: data(trR)?.training_plan?.progress ?? null,
      plan: data(plR)?.plan ?? null,
      team: data(teR) ?? null,
      inquiries: data(inR)?.inquiries ?? null,
    }

    setState({
      ...d,
      recommendedAction: computeAction(d),
      isLoading: false,
      notLeader: !!d.user && d.user.role !== "leader",
    })
  }, [])

  return useMemo(() => ({ state, load }), [state, load])
}
