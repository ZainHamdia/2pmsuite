"use client"

import { Sparkles, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export interface PlanInputsValues {
  cycle_label: string
  cycle_start_date: string
  cycle_end_date: string
  growth_priorities: string
  capacity_priorities: string
  constraints: string
  annual_objectives: string // one per line
}

export const EMPTY_PLAN_INPUTS: PlanInputsValues = {
  cycle_label: "",
  cycle_start_date: "",
  cycle_end_date: "",
  growth_priorities: "",
  capacity_priorities: "",
  constraints: "",
  annual_objectives: "",
}

interface PlanInputsFormProps {
  values: PlanInputsValues
  onChange: (values: PlanInputsValues) => void
  onGenerate: () => void
  isGenerating?: boolean
  error?: string | null
  hasPlan?: boolean
}

/** Generation inputs for the AI business plan. */
export function PlanInputsForm({ values, onChange, onGenerate, isGenerating = false, error, hasPlan }: PlanInputsFormProps) {
  const set = (patch: Partial<PlanInputsValues>) => onChange({ ...values, ...patch })
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">Planning inputs</h2>
      <p className="mt-1 text-sm text-muted-foreground">Set your cycle and priorities; we&apos;ll draft an operating plan by quarter.</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="space-y-2 sm:col-span-1">
          <Label htmlFor="pl-label">Cycle label</Label>
          <Input id="pl-label" className="h-11" value={values.cycle_label}
            onChange={(e) => set({ cycle_label: e.target.value })} placeholder="e.g. 2026 Operating Plan" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pl-start">Cycle start</Label>
          <Input id="pl-start" type="date" className="h-11" value={values.cycle_start_date}
            onChange={(e) => set({ cycle_start_date: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pl-end">Cycle end</Label>
          <Input id="pl-end" type="date" className="h-11" value={values.cycle_end_date}
            onChange={(e) => set({ cycle_end_date: e.target.value })} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="pl-growth">Growth priorities</Label>
          <Textarea id="pl-growth" rows={2} value={values.growth_priorities}
            onChange={(e) => set({ growth_priorities: e.target.value })} placeholder="e.g. Increase coaching revenue and retention" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pl-capacity">Capacity priorities</Label>
          <Textarea id="pl-capacity" rows={2} value={values.capacity_priorities}
            onChange={(e) => set({ capacity_priorities: e.target.value })} placeholder="e.g. Build repeatable delivery systems" />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="pl-constraints">Constraints</Label>
          <Textarea id="pl-constraints" rows={2} value={values.constraints}
            onChange={(e) => set({ constraints: e.target.value })} placeholder="e.g. Founder time is limited" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pl-objectives">Annual objectives (one per line)</Label>
          <Textarea id="pl-objectives" rows={2} value={values.annual_objectives}
            onChange={(e) => set({ annual_objectives: e.target.value })} placeholder={"Grow client pipeline\nImprove operating cadence"} />
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}

      <Button onClick={onGenerate} disabled={isGenerating} className="mt-5 h-12 gap-2 pm-gradient pm-button-shadow font-semibold">
        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {isGenerating ? "Generating..." : hasPlan ? "Generate new plan" : "Generate business plan"}
      </Button>
    </div>
  )
}
