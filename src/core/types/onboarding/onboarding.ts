/** 2PM onboarding progress (Phase 2). */

export type OnboardingStatus = "not_started" | "in_progress" | "complete"

export type OnboardingStep =
  | "core_information"
  | "partners"
  | "leadership_assessment"
  | "goals"
  | "training"

/** Canonical step order used by the wizard and progress bar. */
export const ONBOARDING_STEPS: OnboardingStep[] = [
  "core_information",
  "partners",
  "leadership_assessment",
  "goals",
  "training",
]

export const ONBOARDING_STEP_LABELS: Record<OnboardingStep, string> = {
  core_information: "Core Info",
  partners: "Partners",
  leadership_assessment: "Assessment",
  goals: "Goals",
  training: "Training",
}

export interface Onboarding {
  id: number
  user_id: number
  status: OnboardingStatus
  current_step: OnboardingStep | null
  completed_steps: OnboardingStep[]
  last_saved_at: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface UpdateOnboardingRequest {
  status?: OnboardingStatus
  current_step?: OnboardingStep
  completed_steps?: OnboardingStep[]
}

export interface CompleteStepRequest {
  step: OnboardingStep
}
