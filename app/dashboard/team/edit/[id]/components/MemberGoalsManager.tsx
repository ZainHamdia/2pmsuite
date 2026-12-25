"use client"

import { useState } from "react"
import { Plus, Pencil, Archive, CalendarClock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { MemberGoalDialog } from "./MemberGoalDialog"
import { goalStatusLabel } from "@/src/core/types/team/team-goals"
import type { CreateMemberGoalRequest, MemberGoal, UpdateMemberGoalRequest } from "@/src/core/types/team/team"

interface MemberGoalsManagerProps {
  goals: MemberGoal[]
  isSaving?: boolean
  onAdd: (values: CreateMemberGoalRequest) => void
  onUpdate: (goalId: number, values: UpdateMemberGoalRequest) => void
  onArchive: (goalId: number) => void
}

const STATUS_CLASS: Record<string, string> = {
  not_started: "bg-muted text-muted-foreground",
  in_progress: "bg-info/10 text-info",
  complete: "bg-success/10 text-success",
  paused: "bg-warning/15 text-warning",
  archived: "bg-muted text-muted-foreground",
}

/** Leader-assigned member goals (add / edit / archive). */
export function MemberGoalsManager({ goals, isSaving = false, onAdd, onUpdate, onArchive }: MemberGoalsManagerProps) {
  const [dialog, setDialog] = useState<{ open: boolean; goal: MemberGoal | null }>({ open: false, goal: null })
  const visible = goals.filter((g) => g.status !== "archived")

  const submit = (values: CreateMemberGoalRequest) => {
    if (dialog.goal) onUpdate(dialog.goal.id, values)
    else onAdd(values)
    setDialog({ open: false, goal: null })
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Assigned goals</h2>
        <Button size="sm" variant="outline" className="gap-2" onClick={() => setDialog({ open: true, goal: null })}>
          <Plus className="h-4 w-4" /> Add goal
        </Button>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">No goals assigned yet.</p>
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
                {g.due_date && <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground"><CalendarClock className="h-3.5 w-3.5" /> {g.due_date}</span>}
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="sm" onClick={() => setDialog({ open: true, goal: g })} aria-label="Edit goal"><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="sm" onClick={() => onArchive(g.id)} aria-label="Archive goal" className="text-muted-foreground hover:text-destructive"><Archive className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <MemberGoalDialog open={dialog.open} onOpenChange={(o) => setDialog((s) => ({ ...s, open: o }))} goal={dialog.goal} isSaving={isSaving} onSubmit={submit} />
    </div>
  )
}
