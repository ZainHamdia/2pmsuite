"use client"

import { ArrowLeft, ArrowRight, CheckCircle2, Compass, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AssessmentIntroStepProps {
  /** True when the leader already has a completed assessment result. */
  hasResult?: boolean
  isStarting?: boolean
  onBack: () => void
  /** Starts the 21-question assessment inline (or advances if already completed). */
  onContinue: () => void
}

const POINTS = ["21 quick questions", "Auto-scored results", "Personalized focus areas"]

/**
 * Onboarding Step 3 — assessment intro. The assessment runs inline on this page;
 * "Continue" starts it. The leadership_assessment step completes only after the
 * 21 questions are completed.
 */
export function AssessmentIntroStep({ hasResult = false, isStarting = false, onBack, onContinue }: AssessmentIntroStepProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">Step 3 — Assessment</h2>
        <p className="text-sm text-muted-foreground">Your leadership style is determined through a quick assessment.</p>
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Compass className="h-5 w-5 text-primary" />
          </div>
          <h3 className="text-base font-semibold text-foreground">Leadership Style Assessment</h3>
          {hasResult && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
              <CheckCircle2 className="h-3.5 w-3.5" /> Completed
            </span>
          )}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {hasResult
            ? "You've already completed your leadership assessment. Continue to the next step."
            : "Answer 21 quick questions to identify your leadership style, core strengths, and focus areas. Takes about 5 minutes — you can do it right here."}
        </p>
        {!hasResult && (
          <ul className="mt-3 space-y-1.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2 text-sm text-foreground">
                <CheckCircle2 className="h-4 w-4 text-success" /> {p}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" onClick={onBack} className="gap-1.5" disabled={isStarting}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button
          type="button"
          onClick={onContinue}
          disabled={isStarting}
          className="h-11 gap-2 pm-gradient pm-button-shadow font-semibold"
        >
          {isStarting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isStarting ? "Starting..." : "Continue"}
          {!isStarting && <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
