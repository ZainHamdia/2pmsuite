"use client"

import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { LIKERT_LABELS, type AssessmentQuestion } from "@/src/core/types/leadership/leadership"

interface AssessmentQuestionCardProps {
  question: AssessmentQuestion
  value?: number
  onChange: (value: number) => void
  onPrev: () => void
  onNext: () => void
  isFirst: boolean
  isLast: boolean
  isSubmitting?: boolean
}

/** A single rating (1–5 Likert) question (onboarding copy). */
export function AssessmentQuestionCard({
  question,
  value,
  onChange,
  onPrev,
  onNext,
  isFirst,
  isLast,
  isSubmitting = false,
}: AssessmentQuestionCardProps) {
  const min = question.min_value ?? 1
  const max = question.max_value ?? 5
  const values = Array.from({ length: max - min + 1 }, (_, i) => min + i)

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-foreground">{question.question_text}</h2>

      <div className="space-y-2" role="radiogroup" aria-label="Rating from 1 to 5">
        {values.map((v) => {
          const selected = value === v
          const label = LIKERT_LABELS[v - 1] ?? `${v}`
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(v)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors",
                selected
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card hover:border-primary/40 hover:bg-primary/5",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                  selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {v}
              </span>
              <span className={cn("text-sm", selected ? "font-medium text-foreground" : "text-muted-foreground")}>
                {label}
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" onClick={onPrev} disabled={isSubmitting} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" /> {isFirst ? "Intro" : "Previous"}
        </Button>
        <Button
          type="button"
          onClick={onNext}
          disabled={value === undefined || isSubmitting}
          className="gap-1.5 pm-gradient pm-button-shadow font-semibold"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isLast ? (isSubmitting ? "Scoring..." : "Complete") : "Next"}
          {!isLast && !isSubmitting && <ArrowRight className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
