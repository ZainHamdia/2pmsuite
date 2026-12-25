"use client"

import { CalendarClock } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { MEMBER_STATUS_LABELS, type TeamMember } from "@/src/core/types/team/team"
import { goalStatusLabel } from "@/src/core/types/team/team-goals"

interface MemberProfileDialogProps {
  member: TeamMember | null
  onOpenChange: (open: boolean) => void
}

const GOAL_STATUS_CLASS: Record<string, string> = {
  not_started: "bg-muted text-muted-foreground",
  in_progress: "bg-info/10 text-info",
  complete: "bg-success/10 text-success",
  paused: "bg-warning/15 text-warning",
  archived: "bg-muted text-muted-foreground",
}

/** Read-only member profile + assigned goals (management lives on the edit screen). */
export function MemberProfileDialog({ member, onOpenChange }: MemberProfileDialogProps) {
  const goals = (member?.assigned_goals ?? []).filter((g) => g.status !== "archived")
  return (
    <Dialog open={!!member} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>{member?.name}</DialogTitle>
        </DialogHeader>
        {member && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-muted-foreground">Title</p><p className="font-medium text-foreground">{member.title || "—"}</p></div>
              <div><p className="text-muted-foreground">Email</p><p className="font-medium text-foreground">{member.email || "—"}</p></div>
              <div><p className="text-muted-foreground">Status</p><p className="font-medium text-foreground">{MEMBER_STATUS_LABELS[member.status]}</p></div>
              <div><p className="text-muted-foreground">Category</p><p className="font-medium text-foreground">{member.category?.label || "—"}</p></div>
            </div>
            {member.category?.description && (
              <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">{member.category.description}</p>
            )}

            <div>
              <p className="mb-2 text-sm font-semibold text-foreground">Assigned goals</p>
              {goals.length === 0 ? (
                <p className="text-sm text-muted-foreground">No goals assigned yet.</p>
              ) : (
                <ul className="space-y-2">
                  {goals.map((g) => (
                    <li key={g.id} className="rounded-lg border border-border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">{g.title}</span>
                        <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", GOAL_STATUS_CLASS[g.status])}>{goalStatusLabel(g.status)}</span>
                      </div>
                      {g.due_date && (
                        <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <CalendarClock className="h-3.5 w-3.5" /> {g.due_date}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
