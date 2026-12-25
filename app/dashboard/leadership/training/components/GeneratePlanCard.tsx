"use client"

import { Sparkles, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface GeneratePlanCardProps {
  onGenerate: () => void
  isGenerating?: boolean
  error?: string | null
}

/** Shown when the training plan needs setup. Generates assignments from assessment + focus areas + goals. */
export function GeneratePlanCard({ onGenerate, isGenerating = false, error }: GeneratePlanCardProps) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border bg-card/50 p-8 text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>
      <h2 className="text-xl font-semibold text-foreground">Generate your training plan</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        We&apos;ll build a personalized plan from your leadership style, focus areas, and goals.
      </p>
      {error && (
        <div className="mx-auto mt-4 flex max-w-md items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-left">
          <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
      )}
      <Button onClick={onGenerate} disabled={isGenerating} className="mt-5 h-12 gap-2 pm-gradient pm-button-shadow text-base font-semibold">
        {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {isGenerating ? "Generating..." : "Generate plan"}
      </Button>
    </div>
  )
}
