"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { goalAreaLabel, goalStatusLabel, type LeadershipGoal } from "@/src/core/types/leadership/goals"

const STATUS_CLASS: Record<string, string> = {
  not_started: "bg-muted text-muted-foreground",
  in_progress: "bg-info/10 text-info",
  complete: "bg-success/10 text-success",
  paused: "bg-warning/15 text-warning",
}

/** Goals preview on the leadership overview (backend goals). */
export function GoalsSection({ goals }: { goals: LeadershipGoal[] }) {
  const visible = goals.filter((g) => g.status !== "archived").slice(0, 4)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">Leadership Goals</h2>
        <Link href="/dashboard/leadership/goals" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {visible.length === 0 ? (
        <Card className="border-2 border-dashed">
          <CardContent className="p-6 text-center text-sm text-muted-foreground">
            No goals yet.{" "}
            <Link href="/dashboard/leadership/goals" className="font-medium text-primary hover:underline">
              Set your first goal
            </Link>
            .
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((goal) => (
            <Card key={goal.id} className="pm-card-hover">
              <CardContent className="space-y-2 p-6">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-medium text-foreground">{goal.title}</h3>
                  <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-medium", STATUS_CLASS[goal.status])}>
                    {goalStatusLabel(goal.status)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">{goalAreaLabel(goal.source_type)}</span>
                  {goal.due_period && <span>{goal.due_period}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
