"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { GOAL_STATUS_OPTIONS, type CreateGoalUpdateRequest, type GoalStatus } from "@/src/core/types/leadership/goals"

interface GoalUpdateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goalTitle?: string
  currentStatus?: GoalStatus
  isSaving?: boolean
  onSubmit: (values: CreateGoalUpdateRequest) => void | Promise<void>
}

const NO_CHANGE = "__no_change__"

/** Add a progress note (and optionally change status) to a goal. */
export function GoalUpdateDialog({
  open,
  onOpenChange,
  goalTitle,
  currentStatus,
  isSaving = false,
  onSubmit,
}: GoalUpdateDialogProps) {
  const [note, setNote] = useState("")
  const [status, setStatus] = useState<string>(NO_CHANGE)

  useEffect(() => {
    if (open) {
      setNote("")
      setStatus(NO_CHANGE)
    }
  }, [open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload: CreateGoalUpdateRequest = {}
    if (note.trim()) payload.note = note.trim()
    if (status !== NO_CHANGE) payload.status = status as GoalStatus
    onSubmit(payload)
  }

  const canSubmit = note.trim().length > 0 || status !== NO_CHANGE

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Add progress update</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {goalTitle && <p className="text-sm text-muted-foreground">{goalTitle}</p>}
          <div className="space-y-2">
            <Label htmlFor="update-note">Progress note</Label>
            <Textarea
              id="update-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What progress did you make?"
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="update-status">Change status (optional)</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="update-status" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_CHANGE}>Keep current{currentStatus ? "" : ""}</SelectItem>
                {GOAL_STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" className="pm-gradient pm-button-shadow font-semibold" disabled={isSaving || !canSubmit}>
              {isSaving ? "Saving..." : "Add update"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
