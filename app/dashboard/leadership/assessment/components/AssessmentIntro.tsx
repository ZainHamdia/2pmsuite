"use client"

import { Compass, ArrowRight, CheckCircle2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AssessmentIntroProps {
  onStart: () => void
  isStarting?: boolean
  /** "Take Assessment" for first time, "Retake Assessment" if a result exists. */
  hasResult?: boolean
}

const POINTS = ["21 quick rating questions", "Auto-scored results", "Personalized focus areas"]

/** Assessment intro / start screen. */
export function AssessmentIntro({ onStart, isStarting = false, hasResult = false }: AssessmentIntroProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Compass className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Leadership Style Assessment</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Answer 21 quick questions to discover your dominant leadership style, core strengths, and focus areas for
          development. It takes about 5 minutes.
        </p>
      </div>

      <ul className="mx-auto max-w-sm space-y-2">
        {POINTS.map((p) => (
          <li key={p} className="flex items-center gap-2 text-sm text-foreground">
            <CheckCircle2 className="h-4 w-4 text-success" /> {p}
          </li>
        ))}
      </ul>

      <div className="flex justify-center">
        <Button onClick={onStart} disabled={isStarting} className="h-12 gap-2 pm-gradient pm-button-shadow text-base font-semibold">
          {isStarting && <Loader2 className="h-4 w-4 animate-spin" />}
          {hasResult ? "Retake Assessment" : "Start Assessment"}
          {!isStarting && <ArrowRight className="h-5 w-5" />}
        </Button>
      </div>
    </div>
  )
}
