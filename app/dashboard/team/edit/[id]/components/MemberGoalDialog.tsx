"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GOAL_STATUS_OPTIONS, type GoalStatus } from "@/src/core/types/team/team-goals"
import type { CreateMemberGoalRequest, MemberGoal } from "@/src/core/types/team/team"

interface MemberGoalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal?: MemberGoal | null
  isSaving?: boolean
  onSubmit: (values: CreateMemberGoalRequest) => void | Promise<void>
}

const empty: CreateMemberGoalRequest = { title: "", description: "", status: "not_started", due_date: "" }

/** Add/edit a leader-assigned member goal. */
export function MemberGoalDialog({ open, onOpenChange, goal, isSaving = false, onSubmit }: MemberGoalDialogProps) {
  const [values, setValues] = useState<CreateMemberGoalRequest>(empty)

  useEffect(() => {
    if (open) {
      setValues(goal
        ? { title: goal.title, description: goal.description ?? "", status: goal.status === "archived" ? "not_started" : goal.status, due_date: goal.due_date ?? "" }
        : empty)
    }
  }, [open, goal])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{goal ? "Edit goal" : "Add goal"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(values) }} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="mg-title">Title *</Label>
            <Input id="mg-title" value={values.title} onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))} className="h-11" placeholder="e.g. Lead weekly operations review" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mg-desc">Description</Label>
            <Textarea id="mg-desc" rows={2} value={values.description ?? ""} onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="mg-due">Due date</Label>
              <Input id="mg-due" type="date" value={values.due_date ?? ""} onChange={(e) => setValues((v) => ({ ...v, due_date: e.target.value }))} className="h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mg-status">Status</Label>
              <Select value={values.status} onValueChange={(val) => setValues((v) => ({ ...v, status: val as GoalStatus }))}>
                <SelectTrigger id="mg-status" className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {GOAL_STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</Button>
            <Button type="submit" disabled={isSaving || !values.title.trim()} className="pm-gradient pm-button-shadow font-semibold">
              {isSaving ? "Saving..." : goal ? "Save" : "Add goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
