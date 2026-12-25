"use client"

import { Sparkles, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { INDUSTRIES } from "../../constants"
import type { VisionBrandInputValues } from "@/src/core/types/business/vision-brand"

interface VisionBrandInputsProps {
  values: VisionBrandInputValues
  onChange: (values: VisionBrandInputValues) => void
  onGenerate: () => void
  isGenerating?: boolean
  error?: string | null
  hasStatement?: boolean
}

/** Inputs panel for vision & brand. 4 design fields folded into the API's two fields on generate. */
export function VisionBrandInputs({ values, onChange, onGenerate, isGenerating = false, error, hasStatement }: VisionBrandInputsProps) {
  const set = (patch: Partial<VisionBrandInputValues>) => onChange({ ...values, ...patch })
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold text-foreground">Inputs</h2>
      <p className="mt-1 text-sm text-muted-foreground">Tell us about your business; we&apos;ll draft both statements.</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Industry</Label>
          <Select value={values.industry} onValueChange={(v) => set({ industry: v })}>
            <SelectTrigger className="h-11"><SelectValue placeholder="Select industry" /></SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="vb-target">Target customer</Label>
          <Input id="vb-target" className="h-11" value={values.target_customer}
            onChange={(e) => set({ target_customer: e.target.value })} placeholder="e.g. Founder-led service businesses" />
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <Label htmlFor="vb-outcomes">What outcomes do you help clients achieve?</Label>
        <Input id="vb-outcomes" className="h-11" value={values.outcomes}
          onChange={(e) => set({ outcomes: e.target.value })} placeholder="e.g. Clear priorities and measurable growth" />
      </div>

      <div className="mt-4 space-y-2">
        <Label htmlFor="vb-values">Core values (comma-separated)</Label>
        <Textarea id="vb-values" rows={2} value={values.core_values}
          onChange={(e) => set({ core_values: e.target.value })} placeholder="e.g. clarity, trust, discipline" />
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}

      <Button onClick={onGenerate} disabled={isGenerating} className="mt-5 h-12 gap-2 pm-gradient pm-button-shadow font-semibold">
        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {isGenerating ? "Generating..." : hasStatement ? "Regenerate statements" : "Generate vision & brand"}
      </Button>
    </div>
  )
}
