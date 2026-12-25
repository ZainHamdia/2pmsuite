/** Flexible-cycle business operating plan (Phase 5). */
import type { GenerationSource } from "./vision-brand"

export type Quarter = "q1" | "q2" | "q3" | "q4"
export type ObjectiveStatus = "planned" | "complete" | "delayed" | "removed"
export type PlanStatus = "draft" | "active" | "needs_review" | "archived"
export type CheckInOutcome = "complete" | "delay" | "remove"

export const QUARTERS: Quarter[] = ["q1", "q2", "q3", "q4"]

export const QUARTER_OPTIONS: { value: Quarter; label: string }[] = [
  { value: "q1", label: "Q1" },
  { value: "q2", label: "Q2" },
  { value: "q3", label: "Q3" },
  { value: "q4", label: "Q4" },
]

export const OBJECTIVE_STATUS_OPTIONS: { value: ObjectiveStatus; label: string }[] = [
  { value: "planned", label: "Planned" },
  { value: "complete", label: "Complete" },
  { value: "delayed", label: "Delayed" },
  { value: "removed", label: "Removed" },
]

/** Check-in outcomes the leader can pick per objective (maps to objective status). */
export const CHECKIN_OUTCOME_OPTIONS: { value: CheckInOutcome; label: string; hint: string }[] = [
  { value: "complete", label: "Complete", hint: "Finished as planned" },
  { value: "delay", label: "Delay", hint: "Move to next quarter" },
  { value: "remove", label: "Remove", hint: "No longer relevant" },
]

export const quarterLabel = (q: Quarter): string => q.toUpperCase()
export const objectiveStatusLabel = (s: ObjectiveStatus): string =>
  OBJECTIVE_STATUS_OPTIONS.find((o) => o.value === s)?.label ?? s

export interface PlanObjective {
  id: number
  plan_version_id: number
  quarter: Quarter
  title: string
  description: string | null
  category: string | null
  status: ObjectiveStatus
  sort_order: number
  created_at?: string
  updated_at?: string
}

export interface PlanVersion {
  id: number
  business_plan_id: number
  version_number: number
  previous_version_id: number | null
  summary: string | null
  generation_source: GenerationSource
  is_active: boolean
  generated_by_ai_job_id?: number | null
  generated_at: string | null
  objectives: PlanObjective[]
}

export interface CheckInItem {
  id: number
  check_in_id: number
  objective_id: number
  outcome: CheckInOutcome
  notes: string | null
  objective?: Pick<PlanObjective, "id" | "status">
}

export interface CheckIn {
  id: number
  business_plan_id: number
  plan_version_id: number
  quarter: Quarter
  submitted_by_user_id: number
  notes: string | null
  submitted_at: string
  items: CheckInItem[]
}

export interface BusinessPlan {
  id: number
  leader_id: number
  cycle_label: string | null
  cycle_start_date: string | null
  cycle_end_date: string | null
  status: PlanStatus
  active_leader_id: number | null
  active_version_id: number | null
  active_version: PlanVersion | null
  versions: PlanVersion[]
  check_ins: CheckIn[]
  created_at?: string
  updated_at?: string
}

export interface GeneratePlanRequest {
  cycle_label?: string | null
  cycle_start_date?: string | null
  cycle_end_date?: string | null
  growth_priorities?: string | null
  capacity_priorities?: string | null
  constraints?: string | null
  annual_objectives?: string[]
}

export interface CheckInRequest {
  quarter: Quarter
  notes?: string | null
  items: { objective_id: number; outcome: CheckInOutcome; notes?: string | null }[]
}

export interface RegenerateRequest {
  summary?: string | null
}

/** Group a version's objectives by quarter for rendering. */
export function objectivesByQuarter(version: PlanVersion | null): Record<Quarter, PlanObjective[]> {
  const out: Record<Quarter, PlanObjective[]> = { q1: [], q2: [], q3: [], q4: [] }
  if (!version) return out
  for (const o of [...version.objectives].sort((a, b) => a.sort_order - b.sort_order)) {
    out[o.quarter]?.push(o)
  }
  return out
}
