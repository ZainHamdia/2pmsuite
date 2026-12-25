"use client"

import { Brain } from "lucide-react"
import { WidgetCard } from "./WidgetCard"
import type { AssessmentAttempt } from "@/src/core/types/leadership/leadership"

const fmtDate = (iso?: string | null) => {
  if (!iso) return null
  try { return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) } catch { return iso.slice(0, 10) }
}

export function AssessmentWidget({ result }: { result: AssessmentAttempt | null }) {
  if (!result) {
    return (
      <WidgetCard icon={Brain} title="Leadership Assessment" href="/dashboard/leadership/assessment" cta="Take assessment" status={{ label: "Not started", tone: "empty" }}>
        <p className="text-sm text-muted-foreground">Discover your dominant style, core traits, and focus areas.</p>
      </WidgetCard>
    )
  }
  const date = fmtDate(result.completed_at)
  return (
    <WidgetCard icon={Brain} title="Leadership Assessment" href="/dashboard/leadership" cta="View result" status={{ label: "Completed", tone: "set" }}>
      <p className="text-lg font-bold text-foreground">{result.dominant_style?.name ?? "Completed"}</p>
      <p className="text-xs text-muted-foreground">Dominant style{date ? ` · ${date}` : ""}</p>
      <div className="mt-3 flex gap-4 text-sm">
        <span><span className="font-semibold text-foreground">{result.core_traits?.length ?? 0}</span> <span className="text-muted-foreground">traits</span></span>
        <span><span className="font-semibold text-foreground">{result.blind_spots?.length ?? 0}</span> <span className="text-muted-foreground">blind spots</span></span>
        <span><span className="font-semibold text-foreground">{result.focus_areas?.length ?? 0}</span> <span className="text-muted-foreground">focus areas</span></span>
      </div>
    </WidgetCard>
  )
}
