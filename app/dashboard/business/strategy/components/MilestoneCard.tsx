"use client"

import { Lock } from "lucide-react"
import { cn } from "@/lib/utils"
import { strategyPeriodLabel, type StrategyMilestone } from "@/src/core/types/business/strategy"

/** One roadmap milestone (Year 1 renders locked + linked to the active plan). */
export function MilestoneCard({ milestone }: { milestone: StrategyMilestone }) {
  const locked = milestone.locked
  return (
    <div className={cn("rounded-xl border p-5", locked ? "border-primary/30 bg-primary/5" : "border-border bg-card")}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {strategyPeriodLabel(milestone.period)}
        </span>
        {locked && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            <Lock className="h-3 w-3" /> Linked to active plan
          </span>
        )}
      </div>
      <h3 className="mt-1.5 font-semibold text-foreground">{milestone.title || "—"}</h3>
      {milestone.description && <p className="mt-1 text-sm text-muted-foreground">{milestone.description}</p>}
    </div>
  )
}
