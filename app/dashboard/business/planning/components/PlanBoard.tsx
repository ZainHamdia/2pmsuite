"use client"

import { ClipboardCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ObjectiveCard } from "./ObjectiveCard"
import { objectivesByQuarter, quarterLabel, QUARTERS, type BusinessPlan, type Quarter } from "@/src/core/types/business/plan"

interface PlanBoardProps {
  plan: BusinessPlan
  onCheckIn: (quarter: Quarter) => void
}

const STATUS_TONE: Record<string, string> = {
  active: "bg-success/10 text-success",
  draft: "bg-muted text-muted-foreground",
  needs_review: "bg-warning/15 text-warning",
  archived: "bg-muted text-muted-foreground",
}

/** The active plan version rendered as four quarter columns. */
export function PlanBoard({ plan, onCheckIn }: PlanBoardProps) {
  const grouped = objectivesByQuarter(plan.active_version)
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-foreground">{plan.cycle_label || "Operating plan"}</h2>
          {plan.cycle_start_date && plan.cycle_end_date && (
            <p className="text-sm text-muted-foreground">{plan.cycle_start_date} → {plan.cycle_end_date}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {plan.active_version && <span className="text-xs text-muted-foreground">v{plan.active_version.version_number}</span>}
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_TONE[plan.status] ?? STATUS_TONE.draft}`}>
            {plan.status.replace("_", " ")}
          </span>
        </div>
      </div>

      {plan.active_version?.summary && (
        <p className="mt-3 text-sm text-muted-foreground">{plan.active_version.summary}</p>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {QUARTERS.map((q) => (
          <div key={q} className="flex flex-col rounded-xl border border-border bg-card/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-semibold text-foreground">{quarterLabel(q)}</span>
              <Button variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={() => onCheckIn(q)} disabled={grouped[q].length === 0}>
                <ClipboardCheck className="h-3.5 w-3.5" /> Check-in
              </Button>
            </div>
            <div className="space-y-2">
              {grouped[q].length === 0 ? (
                <p className="text-xs text-muted-foreground">No objectives</p>
              ) : (
                grouped[q].map((o) => <ObjectiveCard key={o.id} objective={o} />)
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
