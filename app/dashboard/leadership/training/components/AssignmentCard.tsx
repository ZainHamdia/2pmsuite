"use client"

import { useState } from "react"
import { Lock, MessageSquarePlus, Lightbulb, CalendarClock, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { TRAINING_STATUS_LABELS, type TrainingAssignment, type TrainingStatus } from "@/src/core/types/leadership/training"

interface AssignmentCardProps {
  assignment: TrainingAssignment
  isUpdating?: boolean
  isReflecting?: boolean
  onStatusChange: (assignment: TrainingAssignment, status: TrainingStatus) => void
  onAddReflection: (assignment: TrainingAssignment, reflection: string) => Promise<boolean> | boolean
}

const STATUS_CLASS: Record<TrainingStatus, string> = {
  locked: "bg-muted text-muted-foreground",
  available: "bg-info/10 text-info",
  in_progress: "bg-warning/15 text-warning",
  complete: "bg-success/10 text-success",
}

const SETTABLE: TrainingStatus[] = ["available", "in_progress", "complete"]

export function AssignmentCard({ assignment, isUpdating = false, isReflecting = false, onStatusChange, onAddReflection }: AssignmentCardProps) {
  const [reflection, setReflection] = useState("")
  const [showReflect, setShowReflect] = useState(false)
  const locked = assignment.status === "locked"
  const m = assignment.module

  const submitReflection = async () => {
    if (!reflection.trim()) return
    const ok = await onAddReflection(assignment, reflection.trim())
    if (ok) {
      setReflection("")
      setShowReflect(false)
    }
  }

  return (
    <div className={cn("rounded-xl border border-border bg-card p-4", locked && "opacity-70")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {locked && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
            <h4 className="font-medium text-foreground">{m?.title}</h4>
          </div>
          {m?.content && <p className="mt-1 text-sm text-muted-foreground">{m.content}</p>}
        </div>
        <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-medium", STATUS_CLASS[assignment.status])}>
          {TRAINING_STATUS_LABELS[assignment.status]}
        </span>
      </div>

      {m?.prompt_text && (
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-primary/5 p-3 text-sm text-foreground/80">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {m.prompt_text}
        </p>
      )}

      {assignment.due_at && (
        <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <CalendarClock className="h-3.5 w-3.5" /> Due {new Date(assignment.due_at).toLocaleDateString()}
        </p>
      )}

      {assignment.reflections?.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-border pt-3">
          {assignment.reflections.map((r) => (
            <li key={r.id} className="text-xs text-muted-foreground">“{r.reflection}”</li>
          ))}
        </ul>
      )}

      {!locked && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Select
            value={SETTABLE.includes(assignment.status) ? assignment.status : "available"}
            onValueChange={(v) => onStatusChange(assignment, v as TrainingStatus)}
            disabled={isUpdating}
          >
            <SelectTrigger className="h-9 w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SETTABLE.map((s) => (
                <SelectItem key={s} value={s}>
                  {TRAINING_STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isUpdating && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
          <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setShowReflect((s) => !s)}>
            <MessageSquarePlus className="h-4 w-4" /> Reflect
          </Button>
        </div>
      )}

      {showReflect && !locked && (
        <div className="mt-3 space-y-2">
          <Textarea value={reflection} onChange={(e) => setReflection(e.target.value)} rows={2} placeholder="Your reflection..." />
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowReflect(false)} disabled={isReflecting}>
              Cancel
            </Button>
            <Button size="sm" className="pm-gradient pm-button-shadow font-semibold" onClick={submitReflection} disabled={isReflecting || !reflection.trim()}>
              {isReflecting ? "Saving..." : "Save reflection"}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
