"use client"

import { GraduationCap } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { WidgetCard } from "./WidgetCard"
import type { TrainingProgress } from "@/src/core/types/leadership/training"

export function TrainingWidget({ progress }: { progress: TrainingProgress | null }) {
  if (!progress || progress.status === "needs_setup") {
    return (
      <WidgetCard icon={GraduationCap} title="Training" href="/dashboard/leadership/training" cta="Generate plan" status={{ label: "Needs setup", tone: "empty" }}>
        <p className="text-sm text-muted-foreground">Generate a personalized training plan from your assessment.</p>
      </WidgetCard>
    )
  }
  const pct = progress.percentage != null ? Math.round(progress.percentage) : 0
  return (
    <WidgetCard icon={GraduationCap} title="Training" href="/dashboard/leadership/training" cta="View training" status={{ label: `${pct}%`, tone: "active" }}>
      <p className="text-2xl font-bold text-foreground">{progress.completed}<span className="text-base font-medium text-muted-foreground">/{progress.total} modules</span></p>
      <Progress value={pct} className="mt-3 h-2" />
    </WidgetCard>
  )
}
