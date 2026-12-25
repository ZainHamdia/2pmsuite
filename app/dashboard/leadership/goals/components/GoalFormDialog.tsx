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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import {
  GOAL_AREA_OPTIONS,
  GOAL_STATUS_OPTIONS,
  type CreateGoalRequest,
  type GoalSourceType,
  type GoalStatus,
  type LeadershipGoal,
} from "@/src/core/types/leadership/goals"

interface GoalFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Present = edit mode (Area is fixed; backend update can't change source_type). */
  goal?: LeadershipGoal | null
  isSaving?: boolean
  errors?: Record<string, string[]> | null
  onSubmit: (values: CreateGoalRequest) => void | Promise<void>
}

const empty: CreateGoalRequest = {
  title: "",
  source_type: "personal_leadership",
  description: "",
  due_period: "",
  status: "not_started",
}

/** Create/edit a custom leadership goal. */
export function GoalFormDialog({ open, onOpenChange, goal, isSaving = false, errors, onSubmit }: GoalFormDialogProps) {
  const [values, setValues] = useState<CreateGoalRequest>(empty)

  useEffect(() => {
    if (open) {
      setValues(
        goal
          ? {
              title: goal.title,
              source_type: goal.source_type,
              description: goal.description ?? "",
              due_period: goal.due_period ?? "",
              status: goal.status === "archived" ? "not_started" : goal.status,
            }
          : empty,
      )
    }
  }, [open, goal])

  const fieldErr = (n: string) => errors?.[n]?.[0]
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(values)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{goal ? "Edit goal" : "Add goal"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="goal-title">Goal title *</Label>
            <Input
              id="goal-title"
              value={values.title}
              onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
              className={cn("h-11", fieldErr("title") && "border-destructive")}
              placeholder="e.g. Improve weekly coaching conversations"
            />
            {fieldErr("title") && <p className="text-sm text-destructive">{fieldErr("title")}</p>}
          </div>

          {!goal && (
            <div className="space-y-2">
              <Label htmlFor="goal-area">Area *</Label>
              <Select
                value={values.source_type}
                onValueChange={(val) => setValues((v) => ({ ...v, source_type: val as GoalSourceType }))}
              >
                <SelectTrigger id="goal-area" className="h-11">
                  <SelectValue placeholder="Select an area" />
                </SelectTrigger>
                <SelectContent>
                  {GOAL_AREA_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="goal-desc">Description</Label>
            <Textarea
              id="goal-desc"
              value={values.description}
              onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
              placeholder="What does success look like?"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="goal-due">Due period</Label>
              <Input
                id="goal-due"
                value={values.due_period}
                onChange={(e) => setValues((v) => ({ ...v, due_period: e.target.value }))}
                className="h-11"
                placeholder="e.g. Q3 2026"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-status">Status</Label>
              <Select
                value={values.status}
                onValueChange={(val) => setValues((v) => ({ ...v, status: val as GoalStatus }))}
              >
                <SelectTrigger id="goal-status" className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GOAL_STATUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" className="pm-gradient pm-button-shadow font-semibold" disabled={isSaving}>
              {isSaving ? "Saving..." : goal ? "Save changes" : "Add goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
