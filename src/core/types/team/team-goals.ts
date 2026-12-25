/** Goal status shared by team-wide goals and leader-assigned member goals. */
export type GoalStatus = "not_started" | "in_progress" | "complete" | "paused" | "archived"

/** Editable statuses (archived is applied via the archive action, not the form). */
export const GOAL_STATUS_OPTIONS: { value: GoalStatus; label: string }[] = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "complete", label: "Complete" },
  { value: "paused", label: "Paused" },
]

export function goalStatusLabel(status: GoalStatus): string {
  return GOAL_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? "Archived"
}

/** Collective leader-owned team goal. */
export interface TeamGoal {
  id: number
  leader_id: number
  title: string
  description: string | null
  status: GoalStatus
  due_date: string | null
  created_at?: string
  updated_at?: string
}

export interface CreateTeamGoalRequest {
  title: string
  description?: string | null
  status?: GoalStatus
  due_date?: string | null
}

export type UpdateTeamGoalRequest = {
  title?: string
  description?: string | null
  status?: GoalStatus
  due_date?: string | null
}
