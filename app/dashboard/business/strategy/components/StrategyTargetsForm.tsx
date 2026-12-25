"use client"

import { Sparkles, Loader2, AlertCircle, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export interface StrategyTargetsValues {
  summary: string
  years_2_3_title: string
  years_2_3_desc: string
  years_4_5_title: string
  years_4_5_desc: string
}

export const EMPTY_STRATEGY_TARGETS: StrategyTargetsValues = {
  summary: "",
  years_2_3_title: "",
  years_2_3_desc: "",
  years_4_5_title: "",
  years_4_5_desc: "",
}

interface StrategyTargetsFormProps {
  values: StrategyTargetsValues
  onChange: (values: StrategyTargetsValues) => void
  onGenerate: () => void
  isGenerating?: boolean
  error?: string | null
  hasStrategy?: boolean
}

/** Inputs for the 5-year strategy. Year 1 is locked to the active plan (not editable here). */
export function StrategyTargetsForm({ values, onChange, onGenerate, isGenerating = false, error, hasStrategy }: StrategyTargetsFormProps) {
  const set = (patch: Partial<StrategyTargetsValues>) => onChange({ ...values, ...patch })
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">Strategic targets</h2>

      <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-4 py-3">
        <Lock className="h-4 w-4 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Year 1 is locked to your active business plan and generated automatically.</p>
      </div>

      <div className="mt-4 space-y-2">
        <Label htmlFor="st-summary">Overall summary (optional)</Label>
        <Input id="st-summary" className="h-11" value={values.summary} onChange={(e) => set({ summary: e.target.value })} placeholder="e.g. Five-year growth path anchored to the current plan" />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="st-23-title">Years 2–3 target</Label>
          <Input id="st-23-title" className="h-11" value={values.years_2_3_title} onChange={(e) => set({ years_2_3_title: e.target.value })} placeholder="e.g. Scale the operating model" />
          <Textarea rows={2} value={values.years_2_3_desc} onChange={(e) => set({ years_2_3_desc: e.target.value })} placeholder="What does scaling look like?" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="st-45-title">Years 4–5 target</Label>
          <Input id="st-45-title" className="h-11" value={values.years_4_5_title} onChange={(e) => set({ years_4_5_title: e.target.value })} placeholder="e.g. Position for market leadership" />
          <Textarea rows={2} value={values.years_4_5_desc} onChange={(e) => set({ years_4_5_desc: e.target.value })} placeholder="Long-range brand, team, and market position" />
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
        {isGenerating ? "Generating..." : hasStrategy ? "Regenerate roadmap" : "Generate 5-year roadmap"}
      </Button>
    </div>
  )
}
