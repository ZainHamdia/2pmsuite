"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  CHECKIN_OUTCOME_OPTIONS,
  quarterLabel,
  type CheckInOutcome,
  type CheckInRequest,
  type PlanObjective,
  type Quarter,
} from "@/src/core/types/business/plan"

interface CheckInDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quarter: Quarter | null
  objectives: PlanObjective[]
  isSaving?: boolean
  onSubmit: (values: CheckInRequest) => void | Promise<void>
}

/** Quarterly check-in: pick an outcome per objective (complete / delay / remove). */
export function CheckInDialog({ open, onOpenChange, quarter, objectives, isSaving = false, onSubmit }: CheckInDialogProps) {
  const [outcomes, setOutcomes] = useState<Record<number, CheckInOutcome | undefined>>({})
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (open) {
      setOutcomes({})
      setNotes("")
    }
  }, [open])

  const items = Object.entries(outcomes)
    .filter(([, o]) => o)
    .map(([id, o]) => ({ objective_id: Number(id), outcome: o as CheckInOutcome }))

  const handleSubmit = () => {
    if (!quarter || items.length === 0) return
    onSubmit({ quarter, notes: notes || null, items })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>{quarter ? `${quarterLabel(quarter)} check-in` : "Check-in"}</DialogTitle>
          <DialogDescription>Choose an outcome for each objective you reviewed.</DialogDescription>
        </DialogHeader>

        <div className="max-h-[50vh] space-y-3 overflow-y-auto py-1">
          {objectives.map((o) => (
            <div key={o.id} className="rounded-lg border border-border p-3">
              <p className="text-sm font-medium text-foreground">{o.title}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {CHECKIN_OUTCOME_OPTIONS.map((opt) => {
                  const active = outcomes[o.id] === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setOutcomes((p) => ({ ...p, [o.id]: active ? undefined : opt.value }))}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                        active ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted",
                      )}
                      title={opt.hint}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Label htmlFor="ci-notes">Notes (optional)</Label>
          <Textarea id="ci-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Context for this check-in" />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSaving || items.length === 0} className="pm-gradient pm-button-shadow font-semibold">
            {isSaving ? "Submitting..." : `Submit check-in${items.length ? ` (${items.length})` : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
