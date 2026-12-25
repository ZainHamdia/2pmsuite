"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/src/contexts/auth-context"
import { useLeaderProfileViewModel } from "@/src/core/viewmodels/leader-profile.viewmodel"
import { usePartnersViewModel } from "@/src/core/viewmodels/partners.viewmodel"
import { useOnboardingViewModel } from "@/src/core/viewmodels/onboarding.viewmodel"
import { useLeadershipAssessmentViewModel } from "@/src/core/viewmodels/leadership-assessment.viewmodel"
import {
  OnboardingProgress,
  CoreInfoStep,
  PartnersStep,
  AssessmentIntroStep,
  AssessmentProgress,
  AssessmentQuestionCard,
  GoalsStep,
  TrainingStep,
  type CoreInfoValues,
} from "./components"
import { AlertCircle } from "lucide-react"
import { useLeadershipGoalsViewModel } from "@/src/core/viewmodels/leadership-goals.viewmodel"
import { useLeadershipTrainingViewModel } from "@/src/core/viewmodels/leadership-training.viewmodel"
import { ONBOARDING_STEPS, type OnboardingStep } from "@/src/core/types/onboarding/onboarding"

export default function OnboardingPage() {
  const router = useRouter()
  const { user } = useAuth()
  const profileVm = useLeaderProfileViewModel()
  const partnersVm = usePartnersViewModel()
  const onboardingVm = useOnboardingViewModel()
  const assessmentVm = useLeadershipAssessmentViewModel()
  const goalsVm = useLeadershipGoalsViewModel()
  const trainingVm = useLeadershipTrainingViewModel()

  const [currentStep, setCurrentStep] = useState<OnboardingStep>("core_information")
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    profileVm.load()
    partnersVm.load()
    onboardingVm.load()
    assessmentVm.loadResult()
    assessmentVm.loadAssessment()
    goalsVm.loadFocusAreas()
    goalsVm.loadGoals()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Resume at the backend's current step once loaded.
  useEffect(() => {
    if (!hydrated && !onboardingVm.state.isLoading && onboardingVm.state.onboarding) {
      const cs = onboardingVm.state.onboarding.current_step
      if (cs) setCurrentStep(cs)
      setHydrated(true)
    }
  }, [hydrated, onboardingVm.state.isLoading, onboardingVm.state.onboarding])

  useEffect(() => {
    if (onboardingVm.state.error) toast.error(onboardingVm.state.error)
  }, [onboardingVm.state.error])

  const completedSteps = onboardingVm.state.onboarding?.completed_steps ?? []
  const stepIndex = ONBOARDING_STEPS.indexOf(currentStep)
  const goBack = () => stepIndex > 0 && setCurrentStep(ONBOARDING_STEPS[stepIndex - 1])
  const goToDashboard = () => router.push("/dashboard")

  const initialValues = useMemo<CoreInfoValues>(
    () => ({
      business_name: profileVm.state.profile?.business_name ?? "",
      title: profileVm.state.profile?.title ?? "",
      phone: profileVm.state.profile?.phone ?? "",
      location: profileVm.state.profile?.location ?? "",
      website: profileVm.state.profile?.website ?? "",
    }),
    [profileVm.state.profile],
  )

  const onCoreContinue = async (values: CoreInfoValues) => {
    const saved = await profileVm.save(values)
    if (!saved) return
    const completed = await onboardingVm.completeStep("core_information")
    if (completed) setCurrentStep("partners")
  }

  const onPartnersContinue = async () => {
    const completed = await onboardingVm.completeStep("partners")
    if (completed) setCurrentStep("leadership_assessment")
  }

  // --- Inline assessment (Step 3 runs on this same page) ---
  const [assessmentPhase, setAssessmentPhase] = useState<"intro" | "questions">("intro")
  const [aIndex, setAIndex] = useState(0)
  const [aAnswers, setAAnswers] = useState<Record<number, number>>({})
  const aQuestions = useMemo(
    () => [...(assessmentVm.state.assessment?.questions ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    [assessmentVm.state.assessment],
  )
  const aCurrent = aQuestions[aIndex]

  const startAssessment = async () => {
    if (assessmentVm.state.result) {
      // Already completed — record the onboarding step (updates progress) then advance.
      await onboardingVm.completeStep("leadership_assessment")
      setCurrentStep("goals")
      return
    }
    setAAnswers({})
    setAIndex(0)
    const created = await assessmentVm.startAttempt()
    if (created) setAssessmentPhase("questions")
  }
  const aNext = async () => {
    const attempt = assessmentVm.state.attempt
    if (!aCurrent || !attempt) return
    const value = aAnswers[aCurrent.id]
    if (value === undefined) return
    await assessmentVm.saveAnswers(attempt.id, [{ question_id: aCurrent.id, value }])
    if (aIndex < aQuestions.length - 1) {
      setAIndex((i) => i + 1)
    } else {
      const done = await assessmentVm.complete(attempt.id)
      if (done) {
        // Mark the onboarding step on this page's onboarding vm so the progress bar updates.
        await onboardingVm.completeStep("leadership_assessment")
        setAssessmentPhase("intro")
        setCurrentStep("goals")
      }
    }
  }
  const aPrev = () => {
    if (aIndex === 0) setAssessmentPhase("intro")
    else setAIndex((i) => i - 1)
  }

  // --- Step 4 (goals) ---
  const obGoals = goalsVm.state.goals.filter((g) => g.status !== "archived")
  const obUsedFocusIds = goalsVm.state.goals.map((g) => g.focus_area_id).filter((x): x is number => x != null)
  const onGoalsContinue = async () => {
    const ok = await onboardingVm.completeStep("goals")
    if (ok) setCurrentStep("training")
  }
  // --- Step 5 (training) ---
  const onTrainingContinue = async () => {
    const ok = await onboardingVm.completeStep("training")
    if (ok) goToDashboard()
  }

  const loading = onboardingVm.state.isLoading || profileVm.state.isLoading

  return (
    <div className="flex min-h-screen justify-center bg-[#F5F7FB] px-4 py-10 dark:bg-background">
      <div className="w-full max-w-[860px] space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">Welcome! Let&apos;s set up your profile.</h1>
          <p className="mt-1 text-sm text-muted-foreground">A few quick steps to get you started.</p>
        </div>

        <OnboardingProgress currentStep={currentStep} completedSteps={completedSteps} />

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {currentStep === "core_information" && (
                <CoreInfoStep
                  leaderName={user?.name ?? ""}
                  initialValues={initialValues}
                  isSaving={profileVm.state.isSaving || onboardingVm.state.isCompleting}
                  errors={profileVm.state.validationErrors}
                  error={profileVm.state.error}
                  onContinue={onCoreContinue}
                />
              )}
              {currentStep === "partners" && (
                <PartnersStep
                  partners={partnersVm.state.partners}
                  isSaving={partnersVm.state.isSaving}
                  isCompleting={onboardingVm.state.isCompleting}
                  errors={partnersVm.state.validationErrors}
                  onCreate={partnersVm.create}
                  onUpdate={partnersVm.update}
                  onDelete={partnersVm.remove}
                  onBack={goBack}
                  onContinue={onPartnersContinue}
                />
              )}
              {currentStep === "leadership_assessment" &&
                (assessmentPhase === "questions" && aCurrent ? (
                  <div className="space-y-6">
                    <AssessmentProgress current={aIndex + 1} total={aQuestions.length} />
                    {assessmentVm.state.error && (
                      <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
                        <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
                        <p className="text-sm text-foreground">{assessmentVm.state.error}</p>
                      </div>
                    )}
                    <AssessmentQuestionCard
                      question={aCurrent}
                      value={aAnswers[aCurrent.id]}
                      onChange={(v) => setAAnswers((p) => ({ ...p, [aCurrent.id]: v }))}
                      onPrev={aPrev}
                      onNext={aNext}
                      isFirst={aIndex === 0}
                      isLast={aIndex === aQuestions.length - 1}
                      isSubmitting={assessmentVm.state.isSaving || assessmentVm.state.isCompleting}
                    />
                  </div>
                ) : (
                  <AssessmentIntroStep
                    hasResult={!!assessmentVm.state.result}
                    isStarting={assessmentVm.state.isStarting}
                    onBack={goBack}
                    onContinue={startAssessment}
                  />
                ))}
              {currentStep === "goals" && (
                <GoalsStep
                  focusAreas={goalsVm.state.focusAreas}
                  goals={obGoals}
                  usedFocusAreaIds={obUsedFocusIds}
                  isLoading={goalsVm.state.isLoadingFocus}
                  isBusy={goalsVm.state.isSaving || onboardingVm.state.isCompleting}
                  onCreateFromFocus={(fa) => goalsVm.createGoalFromFocusArea(fa.id)}
                  onCreateCustom={(title, source_type) => goalsVm.createGoal({ title, source_type })}
                  onBack={goBack}
                  onContinue={onGoalsContinue}
                />
              )}
              {currentStep === "training" && (
                <TrainingStep
                  plan={trainingVm.state.plan}
                  isGenerating={trainingVm.state.isGenerating}
                  error={trainingVm.state.generateError}
                  onGenerate={trainingVm.generatePlan}
                  onBack={goBack}
                  onContinue={onTrainingContinue}
                />
              )}
            </>
          )}
        </div>

        <div className="text-center">
          <button onClick={goToDashboard} className="text-sm text-muted-foreground hover:text-foreground">
            Skip for now
          </button>
        </div>
      </div>
    </div>
  )
}
