"use client"

import { Compass, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { TeamCultureAssessment } from "@/src/core/types/team/culture"

interface CultureCadenceCardProps {
  assessment: TeamCultureAssessment | null
  onEdit: () => void
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border py-2 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-medium text-foreground">{value}</span>
    </div>
  )
}

/** Culture & cadence summary card. */
export function CultureCadenceCard({ assessment, onEdit }: CultureCadenceCardProps) {
  const culture = assessment?.culture_option?.label || assessment?.culture_descriptor || "Not set"
  const meeting = assessment?.meeting_cadence_option?.label || assessment?.meeting_cadence || "Not set"
  const review = assessment?.review_cadence_option?.label || assessment?.review_cadence || "Not set"
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Culture & Cadence</h2>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={onEdit}>
          <Pencil className="h-4 w-4" /> {assessment ? "Update" : "Set up"}
        </Button>
      </div>
      <Row label="Culture" value={culture} />
      <Row label="Meetings" value={meeting} />
      <Row label="Reviews" value={review} />
      {assessment?.notes && <p className="mt-3 text-sm text-muted-foreground">{assessment.notes}</p>}
    </div>
  )
}
