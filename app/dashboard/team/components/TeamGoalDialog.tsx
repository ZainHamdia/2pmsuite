"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { GOAL_STATUS_OPTIONS, type CreateTeamGoalRequest, type GoalStatus, type TeamGoal } from "@/src/core/types/team/team-goals"

interface TeamGoalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal?: TeamGoal | null
  isSaving?: boolean
  errors?: Record<string, string[]> | null
  onSubmit: (values: CreateTeamGoalRequest) => void | Promise<void>
}

const empty: CreateTeamGoalRequest = { title: "", description: "", status: "not_started", due_date: "" }

/** Create/edit a collective team goal. */
export function TeamGoalDialog({ open, onOpenChange, goal, isSaving = false, errors, onSubmit }: TeamGoalDialogProps) {
  const [values, setValues] = useState<CreateTeamGoalRequest>(empty)

  useEffect(() => {
    if (open) {
      setValues(goal
        ? { title: goal.title, description: goal.description ?? "", status: goal.status === "archived" ? "not_started" : goal.status, due_date: goal.due_date ?? "" }
        : empty)
    }
  }, [open, goal])

  const fieldErr = (n: string) => errors?.[n]?.[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{goal ? "Edit team goal" : "Add team goal"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(values) }} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="tg-title">Title *</Label>
            <Input id="tg-title" value={values.title} onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
              className={cn("h-11", fieldErr("title") && "border-destructive")} placeholder="e.g. Improve team meeting discipline" />
            {fieldErr("title") && <p className="text-sm text-destructive">{fieldErr("title")}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="tg-desc">Description</Label>
            <Textarea id="tg-desc" rows={3} value={values.description ?? ""} onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))} placeholder="What does success look like?" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="tg-due">Due date</Label>
              <Input id="tg-due" type="date" value={values.due_date ?? ""} onChange={(e) => setValues((v) => ({ ...v, due_date: e.target.value }))} className="h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tg-status">Status</Label>
              <Select value={values.status} onValueChange={(val) => setValues((v) => ({ ...v, status: val as GoalStatus }))}>
                <SelectTrigger id="tg-status" className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {GOAL_STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</Button>
            <Button type="submit" disabled={isSaving} className="pm-gradient pm-button-shadow font-semibold">
              {isSaving ? "Saving..." : goal ? "Save changes" : "Add goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
