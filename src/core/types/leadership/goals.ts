import type { FocusArea } from "./leadership"

/** Leadership goals (Phase 4). */

export type GoalStatus = "not_started" | "in_progress" | "complete" | "paused" | "archived"

export type GoalSourceType =
  | "assessment_focus_area"
  | "personal_leadership"
  | "team_leadership"
  | "business_leadership"

/** Editable statuses (archived is applied via the archive action, not the form). */
export const GOAL_STATUS_OPTIONS: { value: GoalStatus; label: string }[] = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "complete", label: "Complete" },
  { value: "paused", label: "Paused" },
]

/** Custom-goal areas → source_type (focus-area goals use assessment_focus_area). */
export const GOAL_AREA_OPTIONS: { value: GoalSourceType; label: string }[] = [
  { value: "personal_leadership", label: "Personal" },
  { value: "team_leadership", label: "Team" },
  { value: "business_leadership", label: "Business" },
]

export function goalStatusLabel(status: GoalStatus): string {
  return GOAL_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status
}

export function goalAreaLabel(source: GoalSourceType): string {
  if (source === "assessment_focus_area") return "Focus area"
  return GOAL_AREA_OPTIONS.find((o) => o.value === source)?.label ?? source
}

export interface GoalUpdate {
  id: number
  goal_id: number
  note: string | null
  status: GoalStatus | null
  created_by_type: string
  created_by_id: number
  created_at: string
  updated_at?: string
}

export interface LeadershipGoal {
  id: number
  leader_id: number
  source_type: GoalSourceType
  focus_area_id: number | null
  focus_area?: Partial<FocusArea> | null
  title: string
  description: string | null
  due_period: string | null
  status: GoalStatus
  updates: GoalUpdate[]
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface GoalsProgress {
  total: number
  completed: number
  percentage: number
  status: string
}

export interface CreateGoalRequest {
  source_type?: GoalSourceType
  focus_area_id?: number
  title?: string
  description?: string
  due_period?: string
  status?: GoalStatus
}

export type UpdateGoalRequest = {
  title?: string
  description?: string | null
  due_period?: string | null
  status?: GoalStatus
}

export interface CreateGoalUpdateRequest {
  note?: string
  status?: GoalStatus | null
}
