"use client"

import Link from "next/link"
import { RotateCcw, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { AssessmentAttempt } from "@/src/core/types/leadership/leadership"

interface AssessmentResultProps {
  attempt: AssessmentAttempt
  onRetake: () => void
}

/** Full assessment result: dominant style, ranked scores, traits, blind spots, focus areas. */
export function AssessmentResult({ attempt, onRetake }: AssessmentResultProps) {
  const styleScores = [...(attempt.style_scores ?? [])].sort((a, b) => a.rank - b.rank)
  const dominant = attempt.dominant_style

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Your leadership profile</h1>
          {attempt.completed_at && (
            <p className="text-sm text-muted-foreground">Assessment complete — auto-scored from your 21 answers.</p>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={onRetake} className="gap-1.5">
          <RotateCcw className="h-4 w-4" /> Retake
        </Button>
      </div>

      {dominant && (
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Dominant style</p>
          <h2 className="mt-1 text-2xl font-bold text-primary">{dominant.name}</h2>
          {dominant.short_definition && (
            <p className="mt-2 text-sm text-foreground/80">{dominant.short_definition}</p>
          )}
        </div>
      )}

      {attempt.result_summary && (
        <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
          {attempt.result_summary}
        </p>
      )}

      {styleScores.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-4 text-base font-semibold text-foreground">Style scores</h3>
          <ul className="space-y-3">
            {styleScores.map((s) => (
              <li key={s.leadership_style_id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{s.style?.name ?? `Style ${s.leadership_style_id}`}</span>
                  <span className="text-muted-foreground">{s.normalized_score}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full pm-gradient" style={{ width: `${Math.min(100, s.normalized_score)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {attempt.core_traits?.length > 0 && (
          <section className="rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-3 text-base font-semibold text-foreground">Core strengths</h3>
            <div className="flex flex-wrap gap-2">
              {attempt.core_traits.map((t) => (
                <span key={t.id} className="rounded-full bg-success/10 px-3 py-1 text-sm font-medium text-success">
                  {t.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {attempt.blind_spots?.length > 0 && (
          <section className="rounded-2xl border border-warning/30 bg-warning/5 p-6">
            <h3 className="mb-3 text-base font-semibold text-foreground">Blind spots to develop</h3>
            <div className="flex flex-wrap gap-2">
              {attempt.blind_spots.map((t) => (
                <span key={t.id} className="rounded-full bg-warning/15 px-3 py-1 text-sm font-medium text-warning">
                  {t.name}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      {attempt.focus_areas?.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-6">
          <h3 className="mb-3 text-base font-semibold text-foreground">Recommended focus areas</h3>
          <ul className="space-y-2">
            {attempt.focus_areas.map((f) => (
              <li key={f.id} className="flex items-start gap-2 text-sm text-foreground">
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <span className="font-medium">{f.trait?.name}</span>
                  {f.trait?.description && <span className="text-muted-foreground"> — {f.trait.description}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex justify-end">
        <Button asChild className="pm-gradient pm-button-shadow font-semibold">
          <Link href="/dashboard/leadership">Back to Leadership</Link>
        </Button>
      </div>
    </div>
  )
}
