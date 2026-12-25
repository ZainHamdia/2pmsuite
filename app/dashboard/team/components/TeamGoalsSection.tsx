"use client"

import { Target, Plus, Pencil, Archive, CalendarClock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { goalStatusLabel, type TeamGoal } from "@/src/core/types/team/team-goals"

interface TeamGoalsSectionProps {
  goals: TeamGoal[]
  onAdd: () => void
  onEdit: (goal: TeamGoal) => void
  onArchive: (goal: TeamGoal) => void
}

const STATUS_CLASS: Record<string, string> = {
  not_started: "bg-muted text-muted-foreground",
  in_progress: "bg-info/10 text-info",
  complete: "bg-success/10 text-success",
  paused: "bg-warning/15 text-warning",
  archived: "bg-muted text-muted-foreground",
}

/** Collective leader-set team goals (separate from member goals). */
export function TeamGoalsSection({ goals, onAdd, onEdit, onArchive }: TeamGoalsSectionProps) {
  const visible = goals.filter((g) => g.status !== "archived")
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Team Goals</h2>
        <Button onClick={onAdd} size="sm" className="gap-2 pm-gradient pm-button-shadow font-semibold">
          <Plus className="h-4 w-4" /> Add goal
        </Button>
      </div>
      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No team goals yet. Add a collective goal for the whole team.
        </p>
      ) : (
        <div className="space-y-2">
          {visible.map((g) => (
            <div key={g.id} className="flex items-start justify-between gap-3 rounded-xl border border-border p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-foreground">{g.title}</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", STATUS_CLASS[g.status])}>{goalStatusLabel(g.status)}</span>
                </div>
                {g.description && <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>}
                {g.due_date && (
                  <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarClock className="h-3.5 w-3.5" /> {g.due_date}
                  </span>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="sm" onClick={() => onEdit(g)} aria-label="Edit goal"><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="sm" onClick={() => onArchive(g)} aria-label="Archive goal" className="text-muted-foreground hover:text-destructive"><Archive className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
        <Target className="h-3.5 w-3.5" /> Collective goals for the whole team.
      </div>
    </div>
  )
}
