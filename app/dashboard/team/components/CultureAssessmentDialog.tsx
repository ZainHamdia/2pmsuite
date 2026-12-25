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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { CultureOptions, TeamCultureAssessment, UpdateCultureRequest } from "@/src/core/types/team/culture"
import type { LookupOption } from "@/src/core/types/team/lookup"

interface CultureAssessmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  assessment: TeamCultureAssessment | null
  options: CultureOptions
  isSaving?: boolean
  onSubmit: (values: UpdateCultureRequest) => void | Promise<void>
}

const NONE = "__none__"

function OptionSelect({ label, options, value, onChange }: { label: string; options: LookupOption[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value || NONE} onValueChange={(v) => onChange(v === NONE ? "" : v)}>
        <SelectTrigger className="h-11"><SelectValue placeholder="Select" /></SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>Not set</SelectItem>
          {options.map((o) => <SelectItem key={o.key} value={o.key}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  )
}

/** Edit culture/cadence. Weak/no-process options are valid choices. */
export function CultureAssessmentDialog({ open, onOpenChange, assessment, options, isSaving = false, onSubmit }: CultureAssessmentDialogProps) {
  const [culture, setCulture] = useState("")
  const [meeting, setMeeting] = useState("")
  const [review, setReview] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (open) {
      setCulture(assessment?.culture_option?.key ?? "")
      setMeeting(assessment?.meeting_cadence_option?.key ?? "")
      setReview(assessment?.review_cadence_option?.key ?? "")
      setNotes(assessment?.notes ?? "")
    }
  }, [open, assessment])

  const handleSubmit = () => {
    onSubmit({
      culture_option_key: culture || null,
      meeting_cadence_option_key: meeting || null,
      review_cadence_option_key: review || null,
      notes: notes || null,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Culture & cadence</DialogTitle>
          <DialogDescription>Describe how the team operates today — including weak or no-process states.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <OptionSelect label="Team culture" options={options.culture} value={culture} onChange={setCulture} />
          <OptionSelect label="Meeting cadence" options={options.meeting_cadence} value={meeting} onChange={setMeeting} />
          <OptionSelect label="Review cadence" options={options.review_cadence} value={review} onChange={setReview} />
          <div className="space-y-2">
            <Label htmlFor="culture-notes">Notes</Label>
            <Textarea id="culture-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Context on the team's operating rhythm" />
          </div>
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSaving} className="pm-gradient pm-button-shadow font-semibold">
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
