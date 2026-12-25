"use client"

import { AssignmentCard } from "./AssignmentCard"
import type { TrainingAssignment, TrainingGroup as Group, TrainingStatus } from "@/src/core/types/leadership/training"

interface TrainingGroupProps {
  group: Group
  updatingId?: number | null
  reflectingId?: number | null
  onStatusChange: (assignment: TrainingAssignment, status: TrainingStatus) => void
  onAddReflection: (assignment: TrainingAssignment, reflection: string) => Promise<boolean> | boolean
}

export function TrainingGroup({ group, updatingId, reflectingId, onStatusChange, onAddReflection }: TrainingGroupProps) {
  const pct = group.progress.percentage ?? 0
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">{group.title}</h2>
        <span className="text-sm text-muted-foreground">
          {group.progress.completed}/{group.progress.total}
        </span>
      </div>
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full pm-gradient" style={{ width: `${pct}%` }} />
      </div>

      {group.assignments.length === 0 ? (
        <p className="text-sm text-muted-foreground">No modules in this group yet.</p>
      ) : (
        <div className="space-y-3">
          {group.assignments.map((a) => (
            <AssignmentCard
              key={a.id}
              assignment={a}
              isUpdating={updatingId === a.id}
              isReflecting={reflectingId === a.id}
              onStatusChange={onStatusChange}
              onAddReflection={onAddReflection}
            />
          ))}
        </div>
      )}
    </section>
  )
}
