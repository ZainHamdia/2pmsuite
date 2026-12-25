/** Leadership training plan (Phase 4). */

export type TrainingStatus = "locked" | "available" | "in_progress" | "complete"

export type TrainingCategory = "leadership_style" | "focus_areas" | "leadership_goals" | "career_path"

export const TRAINING_STATUS_LABELS: Record<TrainingStatus, string> = {
  locked: "Locked",
  available: "Available",
  in_progress: "In progress",
  complete: "Complete",
}

export interface TrainingModule {
  id: number
  key: string
  title: string
  category: TrainingCategory
  audience_type: string
  content: string | null
  prompt_text: string | null
  sort_order: number
}

export interface TrainingReflection {
  id: number
  assignment_id: number
  user_id: number
  reflection: string
  created_at: string
  updated_at?: string
}

export interface TrainingAssignment {
  id: number
  assignable_type: string
  assignable_id: number
  training_module_id: number
  module: TrainingModule
  source_type: string
  source_id: number | null
  status: TrainingStatus
  unlock_order: number
  unlocks_at: string | null
  due_at: string | null
  reflections: TrainingReflection[]
  completed_at: string | null
}

export interface TrainingProgress {
  total: number
  completed: number
  percentage: number | null
  status: string // in_progress | complete | needs_setup
}

export interface TrainingGroup {
  key: string
  title: string
  progress: TrainingProgress
  assignments: TrainingAssignment[]
}

export interface TrainingPlan {
  assignable_type: string
  assignable_id: number
  progress: TrainingProgress
  groups: TrainingGroup[]
}

export interface UpdateAssignmentRequest {
  status?: TrainingStatus
  due_at?: string | null
}

export interface ModulesQuery {
  category?: TrainingCategory
  audience_type?: string
}
