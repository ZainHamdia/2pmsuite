interface AssessmentProgressProps {
  current: number // 1-based
  total: number
}

/** "Question X of N" + gradient progress bar (onboarding copy). */
export function AssessmentProgress({ current, total }: AssessmentProgressProps) {
  const pct = total > 0 ? (current / total) * 100 : 0
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">
        Question {current} of {total}
      </p>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full pm-gradient transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
