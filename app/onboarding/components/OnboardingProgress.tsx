"use client"

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  ONBOARDING_STEPS,
  ONBOARDING_STEP_LABELS,
  type OnboardingStep,
} from "@/src/core/types/onboarding/onboarding"

interface OnboardingProgressProps {
  currentStep: OnboardingStep
  completedSteps: OnboardingStep[]
}

/** 5-step onboarding progress indicator (Core Info → … → Training). */
export function OnboardingProgress({ currentStep, completedSteps }: OnboardingProgressProps) {
  const currentIndex = ONBOARDING_STEPS.indexOf(currentStep)
  const pct = (completedSteps.length / ONBOARDING_STEPS.length) * 100

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        {ONBOARDING_STEPS.map((step, i) => {
          const done = completedSteps.includes(step)
          const active = i === currentIndex
          return (
            <div key={step} className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold",
                  done && "bg-success text-white",
                  !done && active && "bg-primary text-primary-foreground",
                  !done && !active && "bg-muted text-muted-foreground",
                )}
              >
                {done ? <Check className="h-5 w-5" /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-[11px]",
                  done ? "text-success" : active ? "font-bold text-primary" : "text-muted-foreground",
                )}
              >
                {ONBOARDING_STEP_LABELS[step]}
              </span>
            </div>
          )
        })}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full pm-gradient transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
