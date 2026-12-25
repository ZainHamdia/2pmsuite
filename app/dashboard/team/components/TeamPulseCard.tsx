"use client"

import { Sparkles, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TeamSummary } from "@/src/core/types/team/summary"

interface TeamPulseCardProps {
  summary: TeamSummary | null
  onGenerate: () => void
  isGenerating?: boolean
  error?: string | null
}

/** AI "Team Pulse" summary card with generate/regenerate. */
export function TeamPulseCard({ summary, onGenerate, isGenerating = false, error }: TeamPulseCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">Team Pulse</h2>
        </div>
        <Button onClick={onGenerate} disabled={isGenerating} variant="outline" size="sm" className="gap-2">
          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {isGenerating ? "Generating..." : summary ? "Regenerate" : "Generate"}
        </Button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {summary?.summary || "Generate a coaching-oriented summary from your team members, goals, strengths, gaps, and culture."}
      </p>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}
    </div>
  )
}
