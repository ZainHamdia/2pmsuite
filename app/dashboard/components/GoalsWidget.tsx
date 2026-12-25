"use client"

import { Target } from "lucide-react"
import { WidgetCard } from "./WidgetCard"
import type { GoalsProgress, LeadershipGoal } from "@/src/core/types/leadership/goals"

export function GoalsWidget({ progress, goals }: { progress: GoalsProgress | null; goals: LeadershipGoal[] }) {
  const total = progress?.total ?? 0
  if (!progress || total === 0) {
    return (
      <WidgetCard icon={Target} title="Leadership Goals" href="/dashboard/leadership/goals" cta="Create goals" status={{ label: "None yet", tone: "empty" }}>
        <p className="text-sm text-muted-foreground">Turn your assessment into measurable leadership goals.</p>
      </WidgetCard>
    )
  }
  const next = goals.find((g) => g.status === "in_progress" || g.status === "not_started")
  return (
    <WidgetCard icon={Target} title="Leadership Goals" href="/dashboard/leadership/goals" cta="View goals" status={{ label: `${Math.round(progress.percentage)}%`, tone: "active" }}>
      <p className="text-2xl font-bold text-foreground">{progress.completed}<span className="text-base font-medium text-muted-foreground">/{total} done</span></p>
      {next && <p className="mt-2 truncate text-sm text-muted-foreground">Next: {next.title}</p>}
    </WidgetCard>
  )
}
