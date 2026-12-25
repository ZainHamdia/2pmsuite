"use client"

import { ArrowLeft, ArrowRight, Sparkles, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TrainingPlan } from "@/src/core/types/leadership/training"

interface TrainingStepProps {
  plan: TrainingPlan | null
  isGenerating?: boolean
  error?: string | null
  onGenerate: () => void
  onBack: () => void
  onContinue: () => void
}

/** Onboarding Step 5 — generate the training plan, then continue. */
export function TrainingStep({ plan, isGenerating = false, error, onGenerate, onBack, onContinue }: TrainingStepProps) {
  const generated = !!plan && plan.progress.status !== "needs_setup"

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground">Step 5 — Training</h2>
        <p className="text-sm text-muted-foreground">Generate a development plan from your style, focus areas, and goals.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}

      {!generated ? (
        <div className="rounded-xl border border-border bg-muted/30 p-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-7 w-7 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">Build your personalized training plan in one click.</p>
          <Button onClick={onGenerate} disabled={isGenerating} className="mt-4 gap-2 pm-gradient pm-button-shadow font-semibold">
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {isGenerating ? "Generating..." : "Generate training plan"}
          </Button>
        </div>
      ) : (
        <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-4">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="h-5 w-5" />
            <span className="text-sm font-semibold">Training plan ready</span>
          </div>
          <ul className="space-y-1">
            {plan!.groups.map((g) => (
              <li key={g.key} className="flex items-center justify-between text-sm text-foreground">
                <span>{g.title}</span>
                <span className="text-muted-foreground">{g.progress.total} module{g.progress.total === 1 ? "" : "s"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onBack} className="gap-1.5" disabled={isGenerating}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button type="button" onClick={onContinue} disabled={isGenerating || !generated} className="h-11 gap-2 pm-gradient pm-button-shadow font-semibold">
          Finish <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
