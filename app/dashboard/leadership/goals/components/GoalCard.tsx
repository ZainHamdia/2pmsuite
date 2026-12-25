"use client"

import { Pencil, MessageSquarePlus, Archive, CalendarClock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { goalAreaLabel, goalStatusLabel, type LeadershipGoal } from "@/src/core/types/leadership/goals"

interface GoalCardProps {
  goal: LeadershipGoal
  onEdit: (goal: LeadershipGoal) => void
  onAddUpdate: (goal: LeadershipGoal) => void
  onArchive: (goal: LeadershipGoal) => void
}

const STATUS_CLASS: Record<string, string> = {
  not_started: "bg-muted text-muted-foreground",
  in_progress: "bg-info/10 text-info",
  complete: "bg-success/10 text-success",
  paused: "bg-warning/15 text-warning",
  archived: "bg-muted text-muted-foreground",
}

export function GoalCard({ goal, onEdit, onAddUpdate, onArchive }: GoalCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-foreground">{goal.title}</h3>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {goalAreaLabel(goal.source_type)}
            </span>
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", STATUS_CLASS[goal.status])}>
              {goalStatusLabel(goal.status)}
            </span>
          </div>
          {goal.description && <p className="text-sm text-muted-foreground">{goal.description}</p>}
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            {goal.due_period && (
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="h-3.5 w-3.5" /> {goal.due_period}
              </span>
            )}
            {goal.updates?.length > 0 && <span>{goal.updates.length} update{goal.updates.length === 1 ? "" : "s"}</span>}
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="sm" onClick={() => onAddUpdate(goal)} aria-label="Add update">
            <MessageSquarePlus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onEdit(goal)} aria-label="Edit goal">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onArchive(goal)}
            aria-label="Archive goal"
            className="text-muted-foreground hover:text-destructive"
          >
            <Archive className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {goal.updates?.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-border pt-3">
          {goal.updates.slice(-2).map((u) => (
            <li key={u.id} className="text-xs text-muted-foreground">
              {u.note ? `“${u.note}”` : null}
              {u.status ? <span className="ml-1 text-foreground/70">→ {goalStatusLabel(u.status)}</span> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
