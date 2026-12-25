"use client"

import { Circle, CheckCircle2, Clock, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { objectiveStatusLabel, type ObjectiveStatus, type PlanObjective } from "@/src/core/types/business/plan"

const STATUS_META: Record<ObjectiveStatus, { icon: typeof Circle; cls: string }> = {
  planned: { icon: Circle, cls: "text-muted-foreground" },
  complete: { icon: CheckCircle2, cls: "text-success" },
  delayed: { icon: Clock, cls: "text-warning" },
  removed: { icon: XCircle, cls: "text-destructive" },
}

/** A single business-plan objective with its status. */
export function ObjectiveCard({ objective }: { objective: PlanObjective }) {
  const meta = STATUS_META[objective.status]
  const Icon = meta.icon
  return (
    <div className={cn("rounded-lg border border-border bg-background p-3", objective.status === "removed" && "opacity-60")}>
      <div className="flex items-start gap-2">
        <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", meta.cls)} />
        <div className="min-w-0">
          <p className={cn("text-sm font-medium text-foreground", objective.status === "removed" && "line-through")}>
            {objective.title}
          </p>
          {objective.description && <p className="mt-0.5 text-xs text-muted-foreground">{objective.description}</p>}
          <div className="mt-1 flex items-center gap-2">
            <span className={cn("text-xs font-medium", meta.cls)}>{objectiveStatusLabel(objective.status)}</span>
            {objective.category && <span className="text-xs text-muted-foreground">· {objective.category}</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
