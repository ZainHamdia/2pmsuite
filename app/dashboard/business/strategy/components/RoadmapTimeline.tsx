"use client"

import { MilestoneCard } from "./MilestoneCard"
import { milestonesByPeriod, STRATEGY_PERIOD_ORDER, type StrategyVersion } from "@/src/core/types/business/strategy"

interface RoadmapTimelineProps {
  version: StrategyVersion
}

/** Generated roadmap rendered as a period-ordered timeline. */
export function RoadmapTimeline({ version }: RoadmapTimelineProps) {
  const grouped = milestonesByPeriod(version)
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">Generated roadmap</h2>
      {version.summary && <p className="mt-1 text-sm text-muted-foreground">{version.summary}</p>}
      <div className="mt-4 space-y-3 border-l-2 border-border pl-5">
        {STRATEGY_PERIOD_ORDER.flatMap((period) =>
          grouped[period].map((m) => (
            <div key={m.id} className="relative">
              <span className="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-card bg-primary" />
              <MilestoneCard milestone={m} />
            </div>
          )),
        )}
      </div>
    </div>
  )
}
