"use client"

import Link from "next/link"
import { Compass, Sparkles, RefreshCw, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { AssessmentAttempt } from "@/src/core/types/leadership/leadership"

interface AssessmentSummaryCardProps {
  result: AssessmentAttempt | null
  isLoading?: boolean
}

const ASSESSMENT_HREF = "/dashboard/leadership/assessment"

/** Leadership overview assessment card: empty "Take Assessment" or a result summary + Retake. */
export function AssessmentSummaryCard({ result, isLoading = false }: AssessmentSummaryCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex justify-center p-10">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    )
  }

  if (!result || !result.dominant_style) {
    return (
      <Card className="border-2 border-dashed">
        <CardContent className="space-y-4 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Compass className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-foreground">Discover Your Leadership Style</h3>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Take a 21-question assessment to find your leadership style, core strengths, and focus areas.
            </p>
          </div>
          <Button asChild className="pm-gradient pm-button-shadow gap-2">
            <Link href={ASSESSMENT_HREF}>
              <Sparkles className="h-4 w-4" /> Take the Assessment
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const topScores = [...(result.style_scores ?? [])].sort((a, b) => a.rank - b.rank).slice(0, 3)

  return (
    <Card className="pm-card-hover">
      <CardContent className="space-y-5 p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Dominant style</p>
            <h3 className="text-2xl font-bold text-primary">{result.dominant_style.name}</h3>
            {result.dominant_style.short_definition && (
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">{result.dominant_style.short_definition}</p>
            )}
          </div>
          <Button asChild variant="outline" size="sm" className="gap-2">
            <Link href={ASSESSMENT_HREF}>
              <RefreshCw className="h-4 w-4" /> Retake
            </Link>
          </Button>
        </div>

        {topScores.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-3">
            {topScores.map((s) => (
              <div key={s.leadership_style_id} className="rounded-xl border border-border bg-card p-3">
                <p className="text-xs font-semibold text-foreground">{s.style?.name}</p>
                <p className="text-sm text-primary">{s.normalized_score}</p>
              </div>
            ))}
          </div>
        )}

        {result.core_traits?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {result.core_traits.map((t) => (
              <span key={t.id} className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
                {t.name}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
