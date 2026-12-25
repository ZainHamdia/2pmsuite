/** 2PM leadership styles + Revision-2 assessment (Phase 3). */

export interface LeadershipTrait {
  id: number
  key: string
  name: string
  description?: string | null
}

export interface LeadershipStyleRef {
  id: number
  key: string
  name: string
}

export interface LeadershipStyle extends LeadershipStyleRef {
  short_definition?: string | null
  strengths?: string[]
  risks?: string[]
  best_used_when?: string | null
  core_traits?: LeadershipTrait[]
  blind_spots?: LeadershipTrait[]
}

export interface AssessmentQuestion {
  id: number
  version_id: number
  leadership_style_id: number
  leadership_trait_id: number
  style: LeadershipStyle
  trait: LeadershipTrait
  question_text: string
  answer_type: "rating"
  min_value: number
  max_value: number
  sort_order: number
}

export interface Assessment {
  id: number
  name: string
  version: number
  status: string
  published_at: string | null
  questions: AssessmentQuestion[]
}

export interface AssessmentAnswer {
  id?: number
  question_id: number
  value: number
}

export interface StyleScore {
  id?: number
  attempt_id?: number
  leadership_style_id: number
  style?: LeadershipStyleRef
  score: number
  normalized_score: number
  rank: number
}

/** Snapshot keyed by style key. */
export type ScoresSnapshot = Record<
  string,
  { leadership_style_id: number; style_name: string; score: number; normalized_score: number; rank: number }
>

export interface FocusArea {
  id: number
  leader_id?: number
  assessment_attempt_id?: number
  leadership_trait_id: number
  trait: LeadershipTrait
  source_style_id?: number
  source_style?: LeadershipStyleRef
  status: string
}

export type AttemptStatus = "draft" | "completed" | "archived"

export interface AssessmentAttempt {
  id: number
  leader_id: number
  version_id: number
  status: AttemptStatus
  dominant_style_id: number | null
  dominant_style: LeadershipStyle | null
  secondary_style_ids: number[]
  scores: ScoresSnapshot | unknown[]
  style_scores: StyleScore[]
  core_traits: LeadershipTrait[]
  blind_spots: LeadershipTrait[]
  focus_areas: FocusArea[]
  answers: AssessmentAnswer[]
  result_summary: string | null
  started_at: string | null
  completed_at: string | null
}

export interface CreateAttemptRequest {
  answers?: AssessmentAnswer[]
}

export interface SaveAnswersRequest {
  answers: AssessmentAnswer[]
}

/** 1–5 Likert labels (index 0 = value 1). */
export const LIKERT_LABELS = [
  "Strongly disagree",
  "Disagree",
  "Neutral",
  "Agree",
  "Strongly agree",
] as const
